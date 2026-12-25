#!/usr/bin/env node
// Adapted from pstack's check-playbooks.mjs (MIT, LICENSES/pstack-MIT.txt).
import { existsSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const BUNDLED = resolve(dirname(fileURLToPath(import.meta.url)), "../playbooks");
const VERB = /^\s*(?:[-*]|\d+\.)\s+\*\*(?:After|Before|Replace|In)\*\*/;
const CHANGE = /^\s*(?:[-*]|\d+\.)\s+\*\*(?:After|Before|Replace|In)\*\*\s+"([^"]+)"/;
const SLOT_CHANGE = /^\s*(?:[-*]|\d+\.)\s+\*\*(?:After|Before|Replace|In)\*\*\s+slot:\s*(@[a-z][a-z-]*)/;
// The named slots a bundled step may carry, written `@name` right after its number.
export const SLOTS = ["@pre-build", "@verify", "@review-extra", "@pre-land", "@land"];
const SLOT_TAG = /`(@[a-z][a-z-]*)`/g;
const flat = (t) => t.replace(/\s+/g, " ");
const slotsIn = (text) => [...text.matchAll(SLOT_TAG)].map((m) => m[1]);

// Every slot tag in a bundled playbook is a known slot, used once in that playbook.
export function checkBundledSlots(bundled = BUNDLED) {
  const problems = [];
  for (const name of readdirSync(bundled).filter((f) => f.endsWith(".md")).sort()) {
    const tags = slotsIn(readFileSync(join(bundled, name), "utf8"));
    for (const tag of new Set(tags)) {
      if (!SLOTS.includes(tag)) problems.push(`playbooks/${name}: \`${tag}\` is not a known slot (${SLOTS.join(", ")})`);
      if (tags.filter((x) => x === tag).length > 1) problems.push(`playbooks/${name}: \`${tag}\` marks more than one step`);
    }
  }
  return problems;
}

export function checkPlaybooks(root, bundled = BUNDLED, rel = ".agents/playbooks") {
  const dir = join(root, rel);
  if (!existsSync(dir)) return [];
  const problems = [];
  const names = readdirSync(dir, { withFileTypes: true }).filter((e) => e.isFile() && e.name.endsWith(".md"));
  for (const name of names.map((e) => e.name).sort()) {
    const path = `${rel}/${name}`;
    const text = readFileSync(join(dir, name), "utf8").replaceAll("\r\n", "\n");
    const front = text.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? "";
    if (!front.match(/^when:[ \t]*(\S.*)$/m)) problems.push(`${path}: no \`when:\` frontmatter naming the requests it serves`);
    const ext = front.match(/^extends:[ \t]*(.*)$/m)?.[1].trim().replace(/^\[(.*)\]$/, "$1");
    if (!ext) {
      if (text.split("\n").some((line) => VERB.test(line))) {
        problems.push(`${path}: it changes bundled steps but its frontmatter has no "extends:" line`);
      }
      continue;
    }
    const bases = ext.split(",").map((s) => s.trim()).filter(Boolean).map((stem) => {
      const file = join(bundled, `${stem}.md`);
      const ok = !/[\\/]/.test(stem) && existsSync(file);
      if (!ok) problems.push(`${path}: extends \`${stem}\`, which this plugin has no playbook for`);
      return ok ? flat(readFileSync(file, "utf8")) : null;
    }).filter(Boolean);
    const baseSlots = new Set(bases.flatMap(slotsIn));
    for (const line of text.split("\n")) {
      if (VERB.test(line) && !CHANGE.test(line) && !SLOT_CHANGE.test(line)) {
        problems.push(`${path}: a change has no straight-quoted step text or slot: ${line.trim().slice(0, 80)}`);
      }
      const slot = line.match(SLOT_CHANGE)?.[1];
      if (slot && !SLOTS.includes(slot)) problems.push(`${path}: slot ${slot} is not a known slot (${SLOTS.join(", ")})`);
      else if (slot && !baseSlots.has(slot)) problems.push(`${path}: slot ${slot} is not in any playbook it extends`);
      const anchor = line.match(CHANGE)?.[1];
      if (anchor && !bases.some((b) => b.includes(flat(anchor)))) {
        problems.push(`${path}: "${anchor}" is not in any playbook it extends`);
      }
    }
  }
  return problems;
}

let direct = false;
try { direct = realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1]); } catch {}
if (direct) {
  const problems = [...checkBundledSlots(), ...checkPlaybooks(resolve(process.argv[2] ?? "."))];
  if (problems.length) { console.error(problems.join("\n")); process.exitCode = 1; }
  else console.log("Every project playbook has `when:`, and every extending one matches this plugin's playbooks and slots.");
}
