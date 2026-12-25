#!/usr/bin/env node
// Every rule a functional design defines has a test that cites its id.
//
//   node check-rule-tests.mjs [--design <file-or-dir>]... [--tests <file-or-dir>]... [--root <dir>]
//
// --design defaults to docs/design; --tests defaults to the whole root.
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { basename, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ID = /\b[A-Z][A-Z0-9]{0,9}-R\d+\b/g;
// A rule is defined only under `## Rules`: a list item `- **AR-R1** (settled: …)` or a table row
// `| AR-R1 | settled | … |`. `~~` marks a dropped rule: its id stays taken, no test is needed.
const RULES = /^##\s+(?:\d+\.\s*)?Rules\b/i;
const DEFINES = /^\s*(?:[-*]|\d+\.|\|)\s*(~~)?[*`]*([A-Z][A-Z0-9]{0,9}-R\d+)\b[*`]*(.*)$/;
const OPEN = /^\(?\s*open\b/i;
const IGNORE = new Set([".git", "node_modules", "worktrees", "dist", "build", "coverage", ".tmp"]);
const TEST_FILE = /(^test_|[._-](test|spec)s?\.[^.]+$)/i;
const TEST_DIR = /(^|\/)(tests?|__tests__|spec)\//;

function walk(path, out = []) {
  if (!existsSync(path)) return out;
  if (statSync(path).isFile()) return out.concat(path);
  const entries = readdirSync(path, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const e of entries) {
    if (e.isDirectory() && !IGNORE.has(e.name)) walk(join(path, e.name), out);
    else if (e.isFile()) out.push(join(path, e.name));
  }
  return out;
}

export function checkRuleTests(root, { design = ["docs/design"], tests = ["."] } = {}) {
  const problems = [];
  const rules = new Map();
  const designFiles = design.flatMap((p) => walk(resolve(root, p))).filter((f) => f.endsWith(".md"));
  for (const file of designFiles) {
    const rel = relative(root, file);
    let inRules = false;
    readFileSync(file, "utf8").split(/\r?\n/).forEach((line, i) => {
      if (/^##\s/.test(line)) inRules = RULES.test(line);
      const m = inRules && line.match(DEFINES);
      if (!m) return;
      const [, dropped, id, rest] = m;
      const at = `${rel}:${i + 1}`;
      if (rules.has(id)) problems.push(`${at}: ${id} is already defined at ${rules.get(id).at}`);
      else rules.set(id, { at, open: !!dropped || OPEN.test(rest.replace(/^[\s:.—|~-]+/, "")) });
    });
  }
  const cited = new Map();
  const designSet = new Set(designFiles);
  for (const file of tests.flatMap((p) => walk(resolve(root, p)))) {
    const rel = relative(root, file);
    if (designSet.has(file) || rel.endsWith(".md") || !(TEST_FILE.test(basename(file)) || TEST_DIR.test(rel))) continue;
    for (const id of readFileSync(file, "utf8").match(ID) ?? []) if (!cited.has(id)) cited.set(id, rel);
  }
  for (const [id, { at, open }] of rules) {
    if (!open && !cited.has(id)) problems.push(`${at}: rule ${id} has no test that cites it`);
  }
  for (const [id, rel] of cited) {
    if (!rules.has(id)) problems.push(`${rel}: cites ${id}, which no design defines`);
  }
  return problems;
}

function parseArgs(argv) {
  const opts = { root: ".", design: [], tests: [] };
  for (let i = 0; i < argv.length; i++) {
    const [flag, value] = [argv[i], argv[i + 1]];
    if (["--root", "--design", "--tests"].includes(flag) && (value === undefined || value.startsWith("--"))) throw new Error(`${flag} needs a value`);
    if (flag === "--root") opts.root = value;
    else if (flag === "--design") opts.design.push(value);
    else if (flag === "--tests") opts.tests.push(value);
    else throw new Error(`unknown argument: ${flag}`);
    i++;
  }
  return opts;
}

let direct = false;
try { direct = realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1]); } catch {}
const USAGE = "usage: node check-rule-tests.mjs [--design <file-or-dir>]... [--tests <file-or-dir>]... [--root <dir>]";
if (direct) {
  let opts;
  try { opts = parseArgs(process.argv.slice(2)); } catch (e) { console.error(`${e.message}\n${USAGE}`); process.exit(2); }
  const { root, design, tests } = opts;
  const missing = [...design, ...tests].filter((p) => !existsSync(resolve(root, p)));
  if (missing.length) { console.error(missing.map((p) => `${p}: no such file or directory`).join("\n")); process.exit(2); }
  const problems = checkRuleTests(resolve(root), {
    design: design.length ? design : undefined,
    tests: tests.length ? tests : undefined,
  });
  if (problems.length) { console.error(problems.join("\n")); process.exitCode = 1; }
  else console.log("Every settled and default rule has a test that cites its id; every cited id is defined.");
}
