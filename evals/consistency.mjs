#!/usr/bin/env node
// Drift check across collectors.
//
//   node evals/consistency.mjs
//
// The collectors are deliberately self-contained — the README tells you to
// symlink a single skill — so shared knowledge lives as copies, and copies
// drift. This asserts the copies still agree on the things that must not
// differ, and names every collector that would answer a question differently
// from its siblings.
//
// It exists because the record-file pattern was widened in one collector and
// left stale in three others within the hour, which is the exact defect
// a loop audit finds in other people's projects.
//
// Second check: every skill the repo names exists. It reads the files
// `git ls-files` lists (tracked only, symlinks skipped), takes the skill,
// playbook and reference names from that same list, and counts as a name:
// `busy-office:<x>` and a backticked `principle-<x>` anywhere; a backticked
// `<skill>#<part>` anywhere, whose part must be the skill's references/<part>.*,
// <part>/MODE.md or a `## <part>` heading in its SKILL.md; a backticked
// hyphenated name in a SKILL.md or a mode's MODE.md; any backticked lowercase
// name in the mode's SKILL.md and playbooks; and, in README.md, AGENTS.md,
// CHANGELOG.md and skills/*/references/, a backticked hyphenated name within
// edit distance 2 of a real skill (a typo such as `loop-docter`). A name
// retired in 0.40.0 (RETIRED) still counts in history: CHANGELOG.md,
// evals/history/, fixtures and gauntlet ROUNDS.md files.
//
// Third check: every skills/<x>/evals/gauntlet/ and skills/<x>/<mode>/evals/gauntlet/
// has BAR.md, ROUNDS.md, evals/evals.json and an instrument (a bar-check spec
// under its id, <x> or <x>#<mode>, or its own CRITIC.md).
//
// Fourth check: this repository's own playbooks (.agents/playbooks/, e.g. its
// plugin-release steps) pass the mode's check-playbooks: each has `when:`, and
// any `extends:` quotes steps or names slots the bundled playbooks still have;
// and the bundled playbooks' slot tags are known slots, each used once. Bundled
// playbooks never name a repo-local one: a user's install does not ship it.

import { readFileSync, readdirSync, existsSync, lstatSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname, basename, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { SPECS } from "./bar-check.mjs";
import { checkPlaybooks, checkBundledSlots } from "../skills/start/scripts/check-playbooks.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const SKILLS = join(HERE, "..", "skills");

// Each rule: what every collector that has an opinion on this must know.
// A collector with no opinion (no matching source at all) is skipped — not
// every collector needs every concept.
const RULES = [
  {
    name: "excludes git worktree copies",
    // A repo with worktrees duplicates its whole tree; any count that includes
    // them is inflated several-fold. This has produced two wrong numbers.
    applies: (src) => /const IGNORE\s*=\s*new Set/.test(src),
    holds: (src) => /"worktrees"/.test(src),
    why: "a count that walks .claude/worktrees/ reports the tree several times over",
  },
  {
    name: "main guard survives a symlinked install",
    // The README installs a single skill by symlink. A guard that compares the
    // raw argv path to import.meta.url never fires through one: the script
    // prints nothing and exits 0. Found in nine scripts on 2026-09-20.
    applies: (src) => /import\.meta\.url/.test(src) && /process\.argv\[1\]/.test(src),
    holds: (src) => /realpathSync\(fileURLToPath\(import\.meta\.url\)\)\s*===\s*realpathSync\(process\.argv\[1\]\)/.test(src),
    why: "run through a symlink the script silently does nothing and exits 0",
  },
  {
    name: "excludes node_modules",
    applies: (src) => /const IGNORE\s*=\s*new Set/.test(src),
    holds: (src) => /"node_modules"/.test(src),
    why: "vendored trees swamp any file count",
  },
  {
    name: "knows the append-only record files",
    // The loop's own bookkeeping is not code, not a queue, and not churn.
    // Two implementations are legitimate: a name list that must be kept
    // current, or discovery from what the governing docs actually name — which
    // needs no list at all. Only the first can drift, so only it is checked.
    applies: (src) => /\[\s*"record"\s*,\s*\/|RECORDS\s*=\s*\/|RECORD_FILE\s*=\s*\//.test(src),
    holds: (src) => {
      const discovers = /stateCandidates|matchAll\(\/\(\[\\w/.test(src);
      const listed = ["loop-log", "resume", "roundtable"].every((t) => src.toLowerCase().includes(t));
      return discovers || listed;
    },
    why: "a loop's log, resume file or .roundtable/ counted as code inflates churn and dilutes every per-commit rate",
  },
];

// A collector is any .mjs in a skill's scripts/, or in a mode folder's scripts/.
const collectors = [];
const SKIP_DIRS = new Set(["fixtures", "node_modules", "evals", "references", "test", "playbooks"]);
const findScripts = (dir, owner) => {
  for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!e.isDirectory() || SKIP_DIRS.has(e.name)) continue;
    const sub = join(dir, e.name);
    if (e.name === "scripts") {
      for (const f of readdirSync(sub).filter((x) => x.endsWith(".mjs")).sort()) {
        collectors.push({ skill: owner, file: join(sub, f), name: `${owner}/${basename(f)}` });
      }
    } else findScripts(sub, `${owner}/${e.name}`);
  }
};
for (const skill of readdirSync(SKILLS).sort()) {
  if (lstatSync(join(SKILLS, skill)).isDirectory()) findScripts(join(SKILLS, skill), skill);
}
// Companion plugins in this repository (plugins/<name>/skills/) ship collectors too.
const PLUGINS = join(HERE, "..", "plugins");
if (existsSync(PLUGINS)) for (const plugin of readdirSync(PLUGINS).sort()) {
  const dir = join(PLUGINS, plugin, "skills");
  if (existsSync(dir)) for (const skill of readdirSync(dir).sort()) findScripts(join(dir, skill), `${plugin}:${skill}`);
}

let failed = 0, checked = 0;
const rows = [];
for (const rule of RULES) {
  const relevant = collectors.filter((c) => rule.applies(readFileSync(c.file, "utf8")));
  if (!relevant.length) continue;
  const bad = relevant.filter((c) => !rule.holds(readFileSync(c.file, "utf8")));
  checked++;
  if (bad.length) failed++;
  rows.push({ rule, of: relevant.length, bad });
}

for (const { rule, of: n, bad } of rows) {
  if (!bad.length) {
    console.log(`✓ ${rule.name} — all ${n} collectors that care agree`);
  } else {
    console.log(`✗ ${rule.name} — ${bad.length} of ${n} drifted`);
    console.log(`    why it matters: ${rule.why}`);
    for (const c of bad) console.log(`    · ${c.name}`);
  }
}
console.log(`\n${checked - failed}/${checked} shared rules consistent across ${collectors.length} collectors`);

// Every skill the repo names must exist. Skills point at each other
// (the rules pack, the router's playbooks, each other's parts), so a renamed or
// removed skill leaves dangling pointers; animated-svg was named for months by
// a skill that nothing shipped. What counts as a reference: see the header.
// A one-word backticked name outside the mode cannot be told apart from a
// command, and prose such as "principle-based" is not a name.
const ROOT = join(HERE, "..");
const EXTERNAL_SKILLS = new Set([
  "explain-landing", "loop", // a repository's own skills, named as "the repository's own step"
  "artifact-design",         // Claude Code's own
]);
// Backticked hyphenated words that are not skills at all.
const NOT_SKILLS = new Set(["extends", "jev-latest", "may-settle", "notion-fetch", "notion-update-page"]);
// Skills merged in 0.40.0. Their old names stay true in history, nowhere else.
const RETIRED = new Set([
  "how", "why", "sharpen-intent", "requeue", "deploy-agents", "graph-engineer", "no-comments",
  "loop-doctor", "loop-economist", "loop-atlas",
  "automate-me", "calibrate-skills", "solo-flow", "make-verify-skill", "queue-and-intent",
  "busy-office-mode", "understand", "blast-radius", "retro", "functional-design",
  "backlog", "orchestrate", "branch-and-land", "containers", "app-verify", "security", "harness",
  "progress-dashboard", "correct", "user-prefs", "decision", "loop-audit",
  "restate-goal", "learn-prefs", "prevent-repeats", "audit-harness", "reflect", "delegate", "run-services",
  "principles-verify", "principles-design", "principles-control", "principles-output",
  ...["attack-the-premise", "boundary-discipline", "decide-at-the-right-level", "encode-lessons-in-structure",
    "evolve-without-breaking", "explain-the-number", "fix-root-causes", "fresh-reviewer",
    "guard-the-context-window", "guard-the-machine", "make-operations-idempotent", "model-the-domain",
    "names-first", "prove-it-works", "standard-first", "stop-on-a-rule", "subtract-before-you-add",
    "test-behavior-not-implementation", "write-nothing-unasked"].map((p) => `principle-${p}`),
]);
const HISTORY = /^(CHANGELOG\.md|evals\/history\/|evals\/fixtures\/)|\/fixtures\/|\/evals\/gauntlet\/ROUNDS\.md$/;
const BINARY = /\.(png|gif|jpe?g|webp|ico|pdf|woff2?)$/;

const isFile = (f) => { try { return lstatSync(f).isFile(); } catch { return false; } };
const tracked = execFileSync("git", ["ls-files", "-z"], { cwd: ROOT, encoding: "utf8" })
  .split("\0").filter((f) => f && isFile(join(ROOT, f))).map((f) => f.split("/"));
const files = tracked.map((p) => join(ROOT, ...p)).filter((f) => !BINARY.test(f));
// Names come from the same index as the files: an untracked skill on disk does not exist for a user.
const skillNames = new Set(tracked.filter((p) => p.length === 3 && p[0] === "skills" && p[2] === "SKILL.md").map((p) => p[1]));
const MODE = join(SKILLS, "start");
const playbookNames = new Set(tracked.filter((p) => p.length === 4 && p[1] === "start" && p[2] === "playbooks" && p[3].endsWith(".md")).map((p) => p[3].slice(0, -3)));
const refNames = (skill, mode) => new Set(tracked.filter((p) => p[0] === "skills" && p[1] === skill && (mode
  ? p[2] === mode && p[3] === "references" && p.length === 5
  : p[2] === "references" && p.length === 4)).map((p) => p.at(-1).replace(/\.[^.]+$/, "")));
// The parts a `<skill>#<part>` may name: its references, its mode folders, its SKILL.md's ## headings.
const slug = (h) => h.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const partsCache = new Map();
const partsOf = (skill) => {
  if (!partsCache.has(skill)) {
    const parts = new Set(refNames(skill));
    for (const p of tracked) if (p[0] === "skills" && p[1] === skill && p.length === 4 && p[3] === "MODE.md") parts.add(p[2]);
    const md = join(SKILLS, skill, "SKILL.md");
    if (existsSync(md)) for (const m of readFileSync(md, "utf8").matchAll(/^#{2,3} (.+)$/gm)) parts.add(slug(m[1]));
    partsCache.set(skill, parts);
  }
  return partsCache.get(skill);
};
const PROSE = new Set(["README.md", "AGENTS.md", "CHANGELOG.md"]);
const distance = (a, b) => {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
};
const nearMiss = (name) => [...skillNames].some((s) => distance(name, s) <= 2);

const dangling = [];
let refs = 0;
for (const file of files) {
  const rel = relative(ROOT, file);
  const skill = rel.split(sep)[1];
  const posix = rel.split(sep).join("/");
  const modeOf = posix.match(/^skills\/[^/]+\/([^/]+)\/MODE\.md$/)?.[1];
  const isSkill = rel === join("skills", skill ?? "", "SKILL.md") || Boolean(modeOf);
  const history = HISTORY.test(posix);
  const closed = file.startsWith(MODE + sep) && file.endsWith(".md");
  const prose = PROSE.has(rel) || (rel.split(sep)[2] === "references" && rel.endsWith(".md"));
  const ownRefs = isSkill ? refNames(skill, modeOf) : new Set();
  readFileSync(file, "utf8").split("\n").forEach((line, i) => {
    const hyphenated = [...line.matchAll(/`([a-z][a-z0-9]*(?:-[a-z0-9]+)+)`/g)].map((m) => m[1]);
    const found = [
      ...[...line.matchAll(/busy-office:([a-z0-9-]+)/g)].map((m) => [m[1], true]),
      ...[...line.matchAll(/`(principle-[a-z0-9]+(?:-[a-z0-9]+)*)`/g)].map((m) => [m[1], true]),
      ...(isSkill || closed ? hyphenated.map((n) => [n, false]) : []),
      ...(prose && !isSkill && !closed ? hyphenated.filter((n) => skillNames.has(n) || nearMiss(n)).map((n) => [n, false]) : []),
      ...(closed ? [...line.matchAll(/`([a-z][a-z0-9]*)`/g)].map((m) => [m[1], false]) : []),
    ];
    for (const m of line.matchAll(/`(?:busy-office:)?([a-z][a-z0-9-]*)#([a-z0-9-]+)`|busy-office:([a-z][a-z0-9-]*)#([a-z0-9-]+)/g)) {
      const [owner, part] = m[1] ? [m[1], m[2]] : [m[3], m[4]];
      refs++;
      if (!skillNames.has(owner)) dangling.push(`${rel}:${i + 1} names \`${owner}#${part}\`, and \`${owner}\` is not a skill`);
      else if (!partsOf(owner).has(part)) dangling.push(`${rel}:${i + 1} names \`${owner}#${part}\`, which \`${owner}\` has no part for`);
    }
    const named = new Map();   // one report per name per line; strict wins
    for (const [name, strict] of found) named.set(name, named.get(name) || strict);
    for (const [name, strict] of named) {
      refs++;
      if (skillNames.has(name) || EXTERNAL_SKILLS.has(name)) continue;
      if (history && RETIRED.has(name)) continue;
      if (!strict && (playbookNames.has(name) || ownRefs.has(name) || NOT_SKILLS.has(name))) continue;
      dangling.push(`${rel}:${i + 1} names \`${name}\``);
    }
  });
}
if (!dangling.length) {
  console.log(`✓ every skill named exists — ${refs} references across ${files.length} files`);
} else {
  console.log(`✗ ${dangling.length} named skills do not exist (add the skill, fix the name, or allow-list a real external one)`);
  for (const d of dangling) console.log(`    · ${d}`);
}
// Third check: every gauntlet is wired. A skill with evals/gauntlet/ has its
// bar, its rounds table and evals.json, and an instrument: a bar-check spec, or
// a CRITIC.md naming its own (graph-engineer's lint).
const has = (...p) => tracked.some((t) => t.join("/") === ["skills", ...p].join("/"));
// A gauntlet sits in a skill (id <x>) or in one of its mode folders (id <x>#<mode>).
const gauntletDirs = [...new Set(tracked.filter((p) => p[0] === "skills").flatMap((p) => {
  const i = p.findIndex((s, j) => s === "evals" && p[j + 1] === "gauntlet");
  return i === 2 || i === 3 ? [p.slice(1, i).join("/")] : [];
}))];
const unwired = gauntletDirs.flatMap((dir) => {
  const g = dir.replace("/", "#"), d = dir.split("/");
  return [
    ...["BAR.md", "ROUNDS.md"].filter((f) => !has(...d, "evals", "gauntlet", f)).map((f) => `${g}: no evals/gauntlet/${f}`),
    ...(has(...d, "evals", "evals.json") ? [] : [`${g}: no evals/evals.json`]),
    ...(SPECS[g] || has(...d, "evals", "gauntlet", "CRITIC.md") ? [] : [`${g}: no spec in evals/bar-check.mjs and no CRITIC.md naming its instrument`]),
  ];
});
const gauntlets = gauntletDirs;
console.log(unwired.length ? `✗ ${unwired.length} gauntlet gaps\n${unwired.map((u) => `    · ${u}`).join("\n")}` : `✓ every gauntlet is wired — ${gauntlets.length} with a bar, rounds, evals and an instrument`);
// Fourth check: the repository's own playbooks are well-formed and are not
// bundled names a user's install would also need.
const localPlaybooks = tracked.filter((p) => p.length === 3 && p[0] === ".agents" && p[1] === "playbooks" && p[2].endsWith(".md")).map((p) => p[2].slice(0, -3));
const localProblems = [
  ...checkBundledSlots(),
  ...checkPlaybooks(ROOT),
  ...localPlaybooks.filter((n) => playbookNames.has(n)).map((n) => `.agents/playbooks/${n}.md: also a bundled playbook, so it silently replaces it here (use extends:)`),
];
console.log(localProblems.length ? `✗ ${localProblems.length} repo-local playbook problems\n${localProblems.map((u) => `    · ${u}`).join("\n")}` : `✓ every repo-local playbook is well-formed: ${localPlaybooks.length} in .agents/playbooks/`);
process.exit(failed || dangling.length || unwired.length || localProblems.length ? 1 : 0);
