#!/usr/bin/env node
// Startup-load check: what every session pays for before it does anything.
//
//   node evals/visibility-check.mjs              # check this repository's skills/
//   node evals/visibility-check.mjs --self-test  # prove the check fails when it should
//
// Claude Code puts the description of every skill without
// `disable-model-invocation: true` into every session's context. This plugin
// keeps that to the entry skill and its shortcuts (ENTRY below); every other
// skill is named by them and read on demand, or typed by the user.
//
// It fails when:
//   - a skill outside ENTRY lacks `disable-model-invocation: true`;
//   - a skill in ENTRY is missing or carries it (the way in would vanish);
//   - the descriptions that load at startup exceed BUDGET characters, counted
//     on the unquoted description value;
//   - a frontmatter value cannot be read (a broken quoted string, say).

import { readFileSync, readdirSync, existsSync, mkdtempSync, mkdirSync, writeFileSync, rmSync, realpathSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

export const ENTRY = ["busy-office-mode", "understand", "blast-radius", "review", "retro"];
export const BUDGET = 2000;

const HERE = dirname(fileURLToPath(import.meta.url));

// The YAML subset skill frontmatter uses: a double-quoted string (JSON escapes),
// a single-quoted string, a plain scalar, or a folded/literal block.
export function readFrontmatter(text, errors = []) {
  const block = text.replaceAll("\r\n", "\n").match(/^---\n([\s\S]*?)\n---(?:\n|$)/)?.[1];
  if (block === undefined) return null;
  const lines = block.split("\n");
  const fields = {};
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^([A-Za-z][\w-]*):[ \t]*(.*)$/);
    if (!m) continue;
    let [, key, raw] = m;
    raw = raw.trim();
    let value;
    if (/^[>|][+-]?$/.test(raw)) {
      const body = [];
      while (i + 1 < lines.length && (/^\s/.test(lines[i + 1]) || lines[i + 1] === "")) body.push(lines[++i].trim());
      value = raw.startsWith(">") ? body.join(" ").replace(/\s+/g, " ").trim() : body.join("\n").trim();
    } else if (raw.startsWith('"')) {
      try { value = JSON.parse(raw); }
      catch { errors.push(`${key}: the quoted value does not parse`); value = undefined; }
    } else if (raw.startsWith("'")) {
      value = raw.slice(1, -1).replaceAll("''", "'");
    } else {
      value = raw;
    }
    fields[key] = value;
  }
  return fields;
}

export function checkVisibility(skillsDir, { entry = ENTRY, budget = BUDGET } = {}) {
  const problems = [];
  const visible = [];
  const hidden = [];
  const dirs = readdirSync(skillsDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort();
  for (const name of dirs) {
    const file = join(skillsDir, name, "SKILL.md");
    if (!existsSync(file)) continue;
    const errors = [];
    const fm = readFrontmatter(readFileSync(file, "utf8"), errors);
    if (!fm) { problems.push(`skills/${name}/SKILL.md: no frontmatter`); continue; }
    for (const e of errors) problems.push(`skills/${name}/SKILL.md: frontmatter ${e}`);
    if (typeof fm.description !== "string" || !fm.description) problems.push(`skills/${name}/SKILL.md: no description`);
    const off = String(fm["disable-model-invocation"]).toLowerCase() === "true";
    const chars = (fm.description ?? "").length;
    if (off) hidden.push(name); else visible.push({ name, chars });
    if (entry.includes(name) && off) problems.push(`skills/${name}: an entry skill is marked disable-model-invocation, so nothing loads it`);
    if (!entry.includes(name) && !off) problems.push(`skills/${name}: not an entry skill, so it needs "disable-model-invocation: true" (its ${chars}-char description would load every session)`);
  }
  for (const name of entry) if (!dirs.includes(name) || !existsSync(join(skillsDir, name, "SKILL.md"))) problems.push(`skills/${name}: entry skill is missing`);
  const total = visible.reduce((s, v) => s + v.chars, 0);
  if (total > budget) problems.push(`startup descriptions total ${total} chars, over the ${budget}-char budget`);
  return { problems, visible, hidden, total, budget };
}

function report(r) {
  for (const v of r.visible) console.log(`  visible  ${v.name.padEnd(18)} ${v.chars} chars`);
  console.log(`visibility: ${r.visible.length} visible, ${r.hidden.length} run-by-hand, ${r.total}/${r.budget} startup description chars`);
  if (r.problems.length) {
    console.log(`✗ ${r.problems.length} visibility problems`);
    for (const p of r.problems) console.log(`    · ${p}`);
  } else {
    console.log("✓ only the entry skills load at startup, within budget");
  }
}

function selfTest() {
  const root = mkdtempSync(join(tmpdir(), "visibility-"));
  const skill = (name, fm) => {
    mkdirSync(join(root, name), { recursive: true });
    writeFileSync(join(root, name, "SKILL.md"), `---\nname: ${name}\n${fm}\n---\n\n# ${name}\n`);
  };
  const cases = [];
  const expect = (label, got, want) => cases.push({ label, ok: got === want, got, want });
  try {
    const entry = ["entry"];
    skill("entry", 'description: "Use when \\"x\\" happens."');
    skill("tool", "description: plain words\ndisable-model-invocation: true");
    let r = checkVisibility(root, { entry, budget: 100 });
    expect("clean tree passes", r.problems.length, 0);
    expect("escaped quotes are unescaped before counting", r.total, 'Use when "x" happens.'.length);

    skill("leaky", "description: >\n  folded block\n  over two lines");
    r = checkVisibility(root, { entry, budget: 100 });
    expect("a non-entry skill without the flag fails", r.problems.some((p) => p.startsWith("skills/leaky:")), true);
    expect("a folded description is counted joined", r.visible.find((v) => v.name === "leaky")?.chars, "folded block over two lines".length);
    rmSync(join(root, "leaky"), { recursive: true });

    skill("entry", 'description: "x"\ndisable-model-invocation: true');
    r = checkVisibility(root, { entry, budget: 100 });
    expect("a hidden entry skill fails", r.problems.some((p) => p.includes("an entry skill is marked")), true);

    skill("entry", `description: "${"y".repeat(101)}"`);
    r = checkVisibility(root, { entry, budget: 100 });
    expect("over budget fails", r.problems.some((p) => p.includes("over the 100-char budget")), true);

    r = checkVisibility(root, { entry: ["entry", "gone"], budget: 1000 });
    expect("a missing entry skill fails", r.problems.some((p) => p.includes("skills/gone: entry skill is missing")), true);

    skill("entry", 'description: "x"');
    skill("broken", 'description: "an unclosed \\q string\ndisable-model-invocation: true');
    let threw = false;
    try { r = checkVisibility(root, { entry, budget: 100 }); } catch { threw = true; }
    expect("a malformed quoted description is a problem row, not a crash", !threw && r.problems.some((p) => p.includes("skills/broken/SKILL.md: frontmatter description: the quoted value does not parse")), true);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
  for (const c of cases) console.log(`${c.ok ? "✓" : "✗"} ${c.label}${c.ok ? "" : ` (got ${c.got}, want ${c.want})`}`);
  const bad = cases.filter((c) => !c.ok).length;
  console.log(`visibility self-test: ${cases.length - bad}/${cases.length} passed`);
  return bad ? 1 : 0;
}

let direct = false;
try { direct = realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1]); } catch {}
if (direct) {
  if (process.argv.includes("--self-test")) {
    process.exitCode = selfTest();
  } else {
    const r = checkVisibility(join(HERE, "..", "skills"));
    report(r);
    process.exitCode = r.problems.length ? 1 : 0;
  }
}
