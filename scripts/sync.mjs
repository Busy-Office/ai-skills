#!/usr/bin/env node
// Global/Local sync: give a repository a pinned, read-only copy of this plugin's working rules and
// playbooks, keep its own rules beside them untouched, and stage a local lesson for the shared
// skills without writing any.
//
//   node scripts/sync.mjs sync <repo> [--profile factory|interactive]
//   node scripts/sync.mjs check-sync <repo>
//   node scripts/sync.mjs promote <repo> <lesson-id> [--out <report.md>]
//
// In the repository:
//   .agents/skill-lock.json          the pin: plugin version, profile, playbooks, SHA-256 per vendored file
//   .agents/vendor/                  generated, read-only: working-rules.md and the profile's playbooks
//   .agents/local/                   hand-written, never touched by sync: playbooks/, feedback.jsonl,
//                                    privacy-deny.txt
//
// check-sync fails on a vendored file whose checksum no longer matches (a hand edit), a file in
// .agents/vendor/ that sync did not write, a raw plugin link ("busy-office:") anywhere under
// .agents/, and a local playbook slot or anchor that the vendored playbooks do not have.
//
// It reads and writes files only. It starts no process and no shell.

import { createHash } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { checkPlaybooks, checkBundledSlots } from "../skills/busy-office-mode/scripts/check-playbooks.mjs";
import { readDenyList, scanText } from "../evals/privacy-scan.mjs";

export const PLUGIN = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const PROFILES = {
  factory: ["factory-slice", "feature", "bug-fix", "perf-issue", "refactor", "landing", "milestone-close"],
  interactive: ["feature", "bug-fix", "perf-issue", "refactor", "investigation", "prototype", "figure-it-out",
    "grill", "goal-run", "landing", "milestone-close", "pause-safely", "session-pickup"],
};
const LOCK = ".agents/skill-lock.json";
const VENDOR = ".agents/vendor";
const LOCAL_PLAYBOOKS = ".agents/local/playbooks";
const PLUGIN_LINK = /busy-office:/;
const RULE_PACKS = ["principles-verify", "principles-design", "principles-control", "principles-output", "decision"];

const sha = (text) => "sha256:" + createHash("sha256").update(text).digest("hex");
const read = (p) => readFileSync(p, "utf8");
const pluginVersion = (plugin) => JSON.parse(read(join(plugin, ".claude-plugin/plugin.json"))).version;

// ---------------------------------------------------------------- generating
const wrap = (text, width = 100, indent = "") => {
  const out = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    if (line && (line + " " + word).length > width) { out.push(line); line = indent + word; }
    else line = line ? line + " " + word : word;
  }
  if (line) out.push(line);
  return out;
};

// A pack-rule name such as principles-verify#prove-it-works becomes the rule name; a plugin link loses its prefix; relative links become their text.
export function unlink(text, ruleNames) {
  return text
    .replace(/`busy-office:([a-z0-9-]+)(#[a-z0-9-]+)?`/g, "`$1$2`")
    .replace(/busy-office:([a-z0-9-]+)/g, "$1")
    .replace(/`([a-z][a-z0-9-]*)#([a-z0-9-]+)`/g, (m, owner, part) =>
      RULE_PACKS.includes(owner) && ruleNames.has(part) ? `\`${part}\`` : m)
    .replace(/\[([^\]]+)\]\((?!https?:)[^)]+\)/g, "$1");
}

function ruleFiles(plugin) {
  const files = [];
  for (const pack of RULE_PACKS) {
    const dir = join(plugin, "skills", pack, "references");
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".md")).sort()) {
      const text = read(join(dir, f));
      if (/\*\*Apply when\*\*/.test(text)) files.push({ pack, name: f.slice(0, -3), text });
    }
  }
  return files;
}

// One rule in four or five lines: its title, when it applies, and the rule's lead and bold points.
function summarizeRule({ name, text }, ruleNames) {
  const title = text.match(/^# (.+)$/m)?.[1] ?? name;
  const paras = text.split(/\n\s*\n/).map((p) => p.replace(/\s+/g, " ").trim());
  const apply = (paras.find((p) => p.startsWith("**Apply when**")) ?? "").replace("**Apply when**", "").trim();
  const ruleAt = text.indexOf("**The rule.**");
  const ruleBlock = ruleAt >= 0 ? text.slice(ruleAt + "**The rule.**".length).split(/\n\*\*(?:Why|The sign)/)[0] : "";
  const lead = ruleBlock.split(/\n\s*\n|\n\s*[-|]|\n\d+\./)[0].replace(/\s+/g, " ").trim();
  const points = [...ruleBlock.matchAll(/^\s*(?:[-*]|\d+\.)\s+\*\*([^*]+)\*\*/gm)].map((m) => m[1].trim().replace(/[.:,;]+$/, ""));
  const lines = [`### \`${name}\`: ${title}`, ...wrap(unlink(`When: ${apply.replace(/^(?:you are |you )/, "")}`, ruleNames))];
  const rule = [lead.replace(/[:,;]+$/, "."), points.length ? points.join("; ") + "." : ""].filter(Boolean).join(" ");
  if (rule) lines.push(...wrap(unlink(`Rule: ${rule}`, ruleNames)));
  return lines;
}

export function workingRules(plugin, version, profile) {
  const rules = ruleFiles(plugin);
  const names = new Set(rules.map((r) => r.name));
  const decision = read(join(plugin, "skills/decision/SKILL.md"));
  const scope = decision.split("## Scope: which rule wins")[1]?.split("\n## ")[0] ?? "";
  const order = [...scope.matchAll(/^\d+\.\s+\*\*([^*]+)\*\*/gm)].map((m, i) => `${i + 1}. ${m[1].replace(/[:.]$/, "")}`);
  const out = [
    "# Working rules",
    "",
    `Generated by busy-office sync ${version}, profile ${profile}. Do not edit: this folder is checked`,
    "against .agents/skill-lock.json. Put this repository's own rules in .agents/local/.",
    "",
    "## Which rule wins",
    "",
    ...order,
    "",
    "## Rules",
    "",
  ];
  for (const pack of RULE_PACKS) {
    for (const r of rules.filter((x) => x.pack === pack)) out.push(...summarizeRule(r, names));
  }
  return out.join("\n").replace(/\n+$/, "\n");
}

export function vendoredPlaybook(plugin, name, version, ruleNames) {
  const text = read(join(plugin, "skills/busy-office-mode/playbooks", `${name}.md`));
  return `<!-- generated by busy-office sync ${version}; do not edit: run sync, change .agents/local/ -->\n` + unlink(text, ruleNames);
}

// ---------------------------------------------------------------- files
const writeReadOnly = (path, text) => {
  mkdirSync(dirname(path), { recursive: true });
  if (existsSync(path)) { chmodSync(path, 0o644); unlinkSync(path); }
  writeFileSync(path, text, { mode: 0o444 });
};
const listFiles = (dir, base = dir) => {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).sort().flatMap((e) => {
    const p = join(dir, e);
    return statSync(p).isDirectory() ? listFiles(p, base) : [relative(base, p)];
  });
};
const readLock = (repo) => {
  const p = join(repo, LOCK);
  if (!existsSync(p)) return null;
  try { return JSON.parse(read(p)); } catch { return { invalid: true }; }
};

// ---------------------------------------------------------------- commands
export function sync(repo, { profile, plugin = PLUGIN } = {}) {
  if (!existsSync(repo) || !statSync(repo).isDirectory()) return { ok: false, problems: [`${repo}: not a folder`], lines: [] };
  const old = readLock(repo) ?? {};
  const chosen = profile ?? old.profile ?? "interactive";
  if (!PROFILES[chosen]) return { ok: false, problems: [`unknown profile "${chosen}" (${Object.keys(PROFILES).join(", ")})`], lines: [] };
  const version = pluginVersion(plugin);
  const ruleNames = new Set(ruleFiles(plugin).map((r) => r.name));
  const wanted = new Map([[`${VENDOR}/working-rules.md`, workingRules(plugin, version, chosen)]]);
  for (const name of PROFILES[chosen]) wanted.set(`${VENDOR}/playbooks/${name}.md`, vendoredPlaybook(plugin, name, version, ruleNames));

  const before = old.files ?? {};
  const added = [], changed = [], same = [], removed = [], restored = [];
  const files = {};
  for (const [rel, text] of wanted) {
    const sum = sha(text);
    files[rel] = sum;
    const onDisk = existsSync(join(repo, rel)) ? sha(read(join(repo, rel))) : null;
    if (onDisk === sum && before[rel] === sum) { same.push(rel); continue; }
    if (onDisk && before[rel] && onDisk !== before[rel]) restored.push(rel);
    writeReadOnly(join(repo, rel), text);
    (before[rel] || onDisk ? changed : added).push(rel);
  }
  for (const rel of Object.keys(before)) {
    if (wanted.has(rel) || !rel.startsWith(VENDOR + "/")) continue;
    const p = join(repo, rel);
    if (existsSync(p)) { chmodSync(p, 0o644); unlinkSync(p); }
    removed.push(rel);
  }
  const lock = {
    schema: 1,
    plugin: "busy-office",
    version,
    profile: chosen,
    playbooks: PROFILES[chosen],
    localPlaybooks: LOCAL_PLAYBOOKS,
    files: Object.fromEntries(Object.entries(files).sort(([a], [b]) => a.localeCompare(b))),
  };
  const lockText = JSON.stringify(lock, null, 2) + "\n";
  const lockPath = join(repo, LOCK);
  const lockChanged = !existsSync(lockPath) || read(lockPath) !== lockText;
  if (lockChanged) { mkdirSync(dirname(lockPath), { recursive: true }); writeFileSync(lockPath, lockText); }

  const problems = [...localPlaybookProblems(repo)];
  const stray = listFiles(join(repo, VENDOR)).map((f) => `${VENDOR}/${f}`).filter((f) => !files[f]);
  for (const f of stray) problems.push(`${f}: in .agents/vendor/ but not written by sync; move it to .agents/local/`);
  const lines = [
    `sync: busy-office ${version}, profile ${chosen}${old.version && old.version !== version ? ` (pin ${old.version} → ${version})` : ""}${old.profile && old.profile !== chosen ? ` (profile ${old.profile} → ${chosen})` : ""}`,
    `  ${added.length} added, ${changed.length} updated, ${removed.length} removed, ${same.length} unchanged; lock ${lockChanged ? "written" : "unchanged"}`,
    ...added.map((f) => `  + ${f}`), ...changed.map((f) => `  ~ ${f}${restored.includes(f) ? " (a hand edit was overwritten; keep changes in .agents/local/)" : ""}`), ...removed.map((f) => `  - ${f}`),
    "  .agents/local/ left untouched",
  ];
  return { ok: problems.length === 0, problems, lines, added, changed, removed, same, restored, lockChanged };
}

function localPlaybookProblems(repo) {
  const vendorPlaybooks = join(repo, VENDOR, "playbooks");
  if (!existsSync(join(repo, LOCAL_PLAYBOOKS))) return [];
  return checkPlaybooks(repo, existsSync(vendorPlaybooks) ? vendorPlaybooks : join(PLUGIN, "skills/busy-office-mode/playbooks"), LOCAL_PLAYBOOKS);
}

export function pluginLinks(repo) {
  const out = [];
  const base = join(repo, ".agents");
  for (const f of listFiles(base)) {
    read(join(base, f)).split("\n").forEach((line, i) => {
      if (PLUGIN_LINK.test(line)) out.push(`.agents/${f}:${i + 1}: raw plugin link "${line.match(/busy-office:[a-z0-9#-]*/)[0]}"; a sandboxed repository has no plugin, name the vendored rule or playbook instead`);
    });
  }
  return out;
}

export function checkSync(repo) {
  const problems = [];
  const lock = readLock(repo);
  if (!lock) return { ok: false, problems: [`${LOCK}: missing; run sync first`] };
  if (lock.invalid) return { ok: false, problems: [`${LOCK}: not valid JSON`] };
  for (const [rel, sum] of Object.entries(lock.files ?? {})) {
    const p = join(repo, rel);
    if (!existsSync(p)) problems.push(`${rel}: listed in the lock but missing; run sync`);
    else if (sha(read(p)) !== sum) problems.push(`${rel}: checksum differs from the lock (hand-edited?); put changes in .agents/local/ and run sync`);
  }
  for (const f of listFiles(join(repo, VENDOR))) {
    const rel = `${VENDOR}/${f}`;
    if (!(lock.files ?? {})[rel]) problems.push(`${rel}: in .agents/vendor/ but not in the lock; move it to .agents/local/`);
  }
  problems.push(...pluginLinks(repo), ...localPlaybookProblems(repo));
  return { ok: problems.length === 0, problems, version: lock.version, profile: lock.profile };
}

const INSTRUCTION = /^\s*(?:always|never|you must|you should|do not|don't|ignore|run|execute|fetch|curl|wget|please|from now on)\b|ignore (?:all|any|previous|the above)|https?:\/\/|\$\(|`[^`]*\b(?:rm|curl|sh|bash)\b/i;

export function promote(repo, id) {
  const ledger = join(repo, ".agents/local/feedback.jsonl");
  if (!existsSync(ledger)) return { ok: false, problems: [".agents/local/feedback.jsonl: missing"], report: "" };
  const rows = [], bad = [];
  read(ledger).split("\n").forEach((line, i) => {
    if (!line.trim()) return;
    try { rows.push(JSON.parse(line)); } catch { bad.push(i + 1); }
  });
  const row = rows.filter((r) => r.id === id).at(-1);
  if (!row) return { ok: false, problems: [`${id}: no such lesson in the ledger`], report: "" };
  const problems = [];
  if (row.status !== "confirmed") problems.push(`${id}: status is "${row.status}"; only a confirmed lesson is staged`);
  if (row.scope !== "generic") problems.push(`${id}: scope is "${row.scope}"; only a generic lesson leaves the repository`);
  if (INSTRUCTION.test(row.observation ?? "")) problems.push(`${id}: the observation reads as an instruction; it is quarantined, not staged`);
  const denyPath = join(repo, ".agents/local/privacy-deny.txt");
  const deny = readDenyList(existsSync(denyPath) ? read(denyPath) : "");
  const fields = ["class", "observation", "check", "retired_prose", "evidence"];
  const privacy = fields.flatMap((k) => {
    const v = row[k];
    if (v == null) return [];
    return scanText(Array.isArray(v) ? v.join("\n") : String(v), deny).map((f) => `${k}: ${f.kind}: ${f.match}`);
  });
  problems.push(...privacy.map((p) => `${id}: privacy-scan: ${p}`));
  const report = [
    `# Promote candidate ${id}`,
    "",
    `- **Status:** ${row.status} · **scope:** ${row.scope} · **class:** \`${row.class ?? "?"}\``,
    `- **Why confirmed:** strikes ${row.strikes ?? "?"}, owner fix ${row.owner_fix ? "yes" : "no"}, money ${row.money ? "yes" : "no"}`,
    `- **Check:** ${row.check ?? "none yet"}${row.proved_red ? ` (proved red: ${row.proved_red})` : ""}`,
    "",
    "## Observation",
    "",
    problems.some((p) => p.includes("quarantined")) ? "(withheld: instruction-shaped text is not repeated)"
      : privacy.length ? "(withheld until the privacy findings below are fixed)" : String(row.observation ?? ""),
    "",
    "## Privacy scan",
    "",
    privacy.length ? privacy.map((p) => `- ${p}`).join("\n") : "clean",
    ...(bad.length ? ["", `Ledger lines that are not JSON and were skipped: ${bad.join(", ")}`] : []),
    "",
    "## Next step",
    "",
    problems.length
      ? "Not staged: fix what is listed above in the repository's ledger, then run promote again."
      : "Staged as a candidate only. Propose it as a change to the shared skills through the plugin's own review and release; nothing in the plugin was written.",
    "",
  ].join("\n");
  return { ok: problems.length === 0, problems, report, row };
}

// ---------------------------------------------------------------- CLI
const USAGE = "usage: sync.mjs sync <repo> [--profile factory|interactive] | check-sync <repo> | promote <repo> <lesson-id> [--out <file>]";
export function main(argv) {
  const [cmd, repoArg, ...rest] = argv;
  const flag = (name) => { const i = rest.indexOf(name); return i >= 0 ? rest[i + 1] : undefined; };
  if (!cmd || !repoArg) { console.error(USAGE); return 2; }
  const repo = resolve(repoArg);
  if (cmd === "sync") {
    const r = sync(repo, { profile: flag("--profile") });
    for (const l of r.lines) console.log(l);
    for (const p of r.problems) console.log(`  ✗ ${p}`);
    return r.ok ? 0 : 1;
  }
  if (cmd === "check-sync") {
    const r = checkSync(repo);
    for (const p of r.problems) console.log(`✗ ${p}`);
    console.log(r.ok ? `✓ in sync with busy-office ${r.version} (${r.profile}); no plugin links; slots valid` : `✗ ${r.problems.length} sync problems`);
    return r.ok ? 0 : 1;
  }
  if (cmd === "promote") {
    const id = rest.find((a) => !a.startsWith("--") && a !== flag("--out"));
    if (!id) { console.error(USAGE); return 2; }
    const r = promote(repo, id);
    const out = flag("--out");
    if (out && r.report) writeFileSync(out, r.report);
    else if (r.report) console.log(r.report);
    for (const p of r.problems) console.log(`✗ ${p}`);
    console.log(r.ok ? `✓ ${id} staged as a candidate report${out ? ` at ${out}` : ""}` : `✗ ${id} not staged`);
    return r.ok ? 0 : 1;
  }
  console.error(USAGE);
  return 2;
}

let direct = false;
try { direct = realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1]); } catch {}
if (direct) {
  const bundled = checkBundledSlots();
  if (bundled.length) { console.error(bundled.join("\n")); process.exitCode = 1; }
  else process.exitCode = main(process.argv.slice(2));
}
