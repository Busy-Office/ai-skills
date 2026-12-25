#!/usr/bin/env node
// Standalone sync check. `scripts/sync.mjs sync` copies this file, unchanged, to a repository's
// .agents/vendor/check-sync.mjs, so the repository can run it in its own gate with no plugin:
//
//   node .agents/vendor/check-sync.mjs [repo]      # repo defaults to the folder that holds .agents/
//
// It fails on:
//   - a file listed in .agents/skill-lock.json that is missing or whose SHA-256 differs (this
//     file is listed too, so an edit to the checker is caught);
//   - a file in .agents/vendor/ that the lock does not list;
//   - a raw plugin link (the plugin's name followed by a colon) anywhere under .agents/;
//   - a playbook in .agents/local/playbooks/ with no `when:`, an `extends:` naming no vendored
//     playbook, or a change whose quoted step or slot the vendored playbooks do not have.
//
// Zero dependencies: Node 22 or later, built-in modules only. It reads files; it starts no process.

import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const LOCK = ".agents/skill-lock.json";
const VENDOR = ".agents/vendor";
const LOCAL_PLAYBOOKS = ".agents/local/playbooks";
const PLUGIN_LINK = new RegExp(["busy", "office"].join("-") + ":[a-z0-9#-]*");
export const SLOTS = ["@pre-build", "@verify", "@review-extra", "@pre-land", "@land"];
const VERB = /^\s*(?:[-*]|\d+\.)\s+\*\*(?:After|Before|Replace|In)\*\*/;
const CHANGE = /^\s*(?:[-*]|\d+\.)\s+\*\*(?:After|Before|Replace|In)\*\*\s+"([^"]+)"/;
const SLOT_CHANGE = /^\s*(?:[-*]|\d+\.)\s+\*\*(?:After|Before|Replace|In)\*\*\s+slot:\s*(@[a-z][a-z-]*)/;
const SLOT_TAG = /`(@[a-z][a-z-]*)`/g;

const read = (p) => readFileSync(p, "utf8");
const sha = (text) => "sha256:" + createHash("sha256").update(text).digest("hex");
const flat = (t) => t.replace(/\s+/g, " ");
const listFiles = (dir, base = dir) => {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).sort().flatMap((e) => {
    const p = join(dir, e);
    return statSync(p).isDirectory() ? listFiles(p, base) : [relative(base, p)];
  });
};

// The same rules as the plugin's check-playbooks.mjs, against the vendored playbooks.
export function checkLocalPlaybooks(repo, bundled = join(repo, VENDOR, "playbooks"), rel = LOCAL_PLAYBOOKS) {
  const dir = join(repo, rel);
  if (!existsSync(dir)) return [];
  const problems = [];
  const names = readdirSync(dir, { withFileTypes: true }).filter((e) => e.isFile() && e.name.endsWith(".md")).map((e) => e.name).sort();
  for (const name of names) {
    const path = `${rel}/${name}`;
    const text = read(join(dir, name)).replaceAll("\r\n", "\n");
    const front = text.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? "";
    if (!front.match(/^when:[ \t]*(\S.*)$/m)) problems.push(`${path}: no \`when:\` frontmatter naming the requests it serves`);
    const ext = front.match(/^extends:[ \t]*(.*)$/m)?.[1].trim().replace(/^\[(.*)\]$/, "$1");
    if (!ext) {
      if (text.split("\n").some((line) => VERB.test(line))) problems.push(`${path}: it changes bundled steps but its frontmatter has no "extends:" line`);
      continue;
    }
    const bases = ext.split(",").map((s) => s.trim()).filter(Boolean).map((stem) => {
      const file = join(bundled, `${stem}.md`);
      const ok = !/[\\/]/.test(stem) && existsSync(file);
      if (!ok) problems.push(`${path}: extends \`${stem}\`, which this plugin has no playbook for`);
      return ok ? flat(read(file)) : null;
    }).filter(Boolean);
    const baseSlots = new Set(bases.flatMap((b) => [...b.matchAll(SLOT_TAG)].map((m) => m[1])));
    for (const line of text.split("\n")) {
      if (VERB.test(line) && !CHANGE.test(line) && !SLOT_CHANGE.test(line)) {
        problems.push(`${path}: a change has no straight-quoted step text or slot: ${line.trim().slice(0, 80)}`);
      }
      const slot = line.match(SLOT_CHANGE)?.[1];
      if (slot && !SLOTS.includes(slot)) problems.push(`${path}: slot ${slot} is not a known slot (${SLOTS.join(", ")})`);
      else if (slot && !baseSlots.has(slot)) problems.push(`${path}: slot ${slot} is not in any playbook it extends`);
      const anchor = line.match(CHANGE)?.[1];
      if (anchor && !bases.some((b) => b.includes(flat(anchor)))) problems.push(`${path}: "${anchor}" is not in any playbook it extends`);
    }
  }
  return problems;
}

export function pluginLinks(repo) {
  const out = [];
  const base = join(repo, ".agents");
  for (const f of listFiles(base)) {
    read(join(base, f)).split("\n").forEach((line, i) => {
      const m = line.match(PLUGIN_LINK);
      if (m) out.push(`.agents/${f}:${i + 1}: raw plugin link "${m[0]}"; a sandboxed repository has no plugin, name the vendored rule or playbook instead`);
    });
  }
  return out;
}

export function checkSync(repo) {
  const lockPath = join(repo, LOCK);
  if (!existsSync(lockPath)) return { ok: false, problems: [`${LOCK}: missing; run sync first`] };
  let lock;
  try { lock = JSON.parse(read(lockPath)); } catch { return { ok: false, problems: [`${LOCK}: not valid JSON`] }; }
  const files = lock.files ?? {};
  const problems = [];
  for (const [rel, sum] of Object.entries(files)) {
    const p = join(repo, rel);
    if (!existsSync(p)) problems.push(`${rel}: listed in the lock but missing; run sync`);
    else if (sha(read(p)) !== sum) problems.push(`${rel}: checksum differs from the lock (hand-edited?); put changes in .agents/local/ and run sync`);
  }
  for (const f of listFiles(join(repo, VENDOR))) {
    const rel = `${VENDOR}/${f}`;
    if (!files[rel]) problems.push(`${rel}: in .agents/vendor/ but not in the lock; move it to .agents/local/`);
  }
  problems.push(...pluginLinks(repo), ...checkLocalPlaybooks(repo));
  return { ok: problems.length === 0, problems, version: lock.version, profile: lock.profile };
}

export function main(argv, here = dirname(fileURLToPath(import.meta.url))) {
  const repo = resolve(argv[0] ?? join(here, "..", ".."));
  const r = checkSync(repo);
  for (const p of r.problems) console.log(`✗ ${p}`);
  console.log(r.ok ? `✓ in sync with busy-office ${r.version} (${r.profile}); no plugin links; slots valid` : `✗ ${r.problems.length} sync problems`);
  return r.ok ? 0 : 1;
}

let direct = false;
try { direct = realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1]); } catch {}
if (direct) process.exitCode = main(process.argv.slice(2));
