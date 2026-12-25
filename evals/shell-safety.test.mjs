// A file name, heading or setting in the repository a collector reads is data. None of it may run a command.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SKILLS = join(dirname(fileURLToPath(import.meta.url)), "..", "skills");
const P = "$(touch MARK)";
const LOOP = "run /loop every hour\n";

const CASES = {
  "queue-and-intent#queue: queue file name": ["queue-and-intent/queue/scripts/queue.mjs", {
    [`docs/backlog-${P}.md`]: "# Backlog\n\n- [ ] Export the monthly invoice list as a file for accountants\n" }],
  "queue-and-intent#intent: intent file name": ["queue-and-intent/intent/scripts/intent.mjs", {
    [`docs/vision-${P}.md`]: "# Vision\n\n## Purpose\n\nHelp small firms close their books every month.\n" }],
  "loop-audit#economist: loop skill folder name": ["loop-audit/economist/scripts/weight.mjs", {
    [`.claude/skills/loop-${P}/SKILL.md`]: "---\nname: loop\ndescription: loop\n---\nEvery tick read this.\n", "CLAUDE.md": LOOP }],
  "loop-audit#doctor: intent file name": ["loop-audit/doctor/scripts/inventory.mjs", {
    ".claude/loop-doctor.json": JSON.stringify({ intent: `docs/${P}.md` }), [`docs/${P}.md`]: "# Intent\n", "CLAUDE.md": LOOP }],
  "loop-audit#doctor: intent heading": ["loop-audit/doctor/scripts/inventory.mjs", {
    ".claude/loop-doctor.json": JSON.stringify({ intent: `CLAUDE.md#Objective ${P}` }), "CLAUDE.md": `## Objective ${P}\n\n${LOOP}` }],
  "loop-audit#doctor: state file folder name": ["loop-audit/doctor/scripts/inventory.mjs", {
    ".claude/skills/loop/SKILL.md": "---\nname: loop\ndescription: loop\n---\nAt wake, read first STATUS.md\n",
    [`${P}/STATUS.md`]: "# Status\n\nSTATUS: OPEN\n", "CLAUDE.md": LOOP }],
  "progress-dashboard: github setting": ["progress-dashboard/scripts/collect.mjs", {
    ".claude/progress.json": JSON.stringify({ github: "a/b; touch MARK #" }), "README.md": "# App\n" }],
};

for (const [name, [script, files]] of Object.entries(CASES)) {
  test(name, () => {
    const dir = mkdtempSync(join(tmpdir(), "shell-safety-"));
    try {
      for (const [path, body] of Object.entries(files)) {
        mkdirSync(dirname(join(dir, path)), { recursive: true });
        writeFileSync(join(dir, path), body);
      }
      const git = (...args) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com",
        "-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null", ...args], { cwd: dir, stdio: "ignore" });
      git("init", "-q"); git("add", "-A"); git("commit", "-qm", "one");
      // A stub gh: the test never reaches GitHub.
      const bin = join(dir, ".git", "stub-bin");
      mkdirSync(bin);
      writeFileSync(join(bin, "gh"), "#!/bin/sh\necho '[]'\n", { mode: 0o755 });
      const env = { ...process.env, PATH: `${bin}${delimiter}${process.env.PATH}` };
      const run = spawnSync("node", [join(SKILLS, script), dir, "--json-only"], { cwd: dir, env, encoding: "utf8", timeout: 60000 });
      assert.equal(run.status, 0, run.stderr);
      assert.equal(existsSync(join(dir, "MARK")), false, "a command in the repository's text ran");
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
}

// The one shell command: the dashboard's documented `refresh` setting, run only with --run-refresh after the user's yes.
const ALLOWED = "execSync(manifest.refresh,";

test("no script starts a shell", () => {
  const bad = [];
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, e.name);
      if (e.isDirectory()) { if (!["fixtures", "node_modules", "test"].includes(e.name)) walk(path); continue; }
      if (!/\.(mjs|cjs|js)$/.test(e.name) || /\.test\.mjs$/.test(e.name)) continue;
      readFileSync(path, "utf8").split("\n").forEach((line, i) => {
        const code = line.replace(ALLOWED, "");
        if (/^\s*import\b/.test(code)) return;
        if (/\bexecSync\b|\bexec\(\s*[`"']|[{,]\s*shell:\s*(?!false)/.test(code)) bad.push(`${path}:${i + 1}: use execFileSync with an argument list`);
      });
    }
  };
  for (const dir of ["skills", "evals", "bin", "hooks", "scripts", "plugins"]) if (existsSync(join(SKILLS, "..", dir))) walk(join(SKILLS, "..", dir));
  assert.deepEqual(bad, []);
});

// The Global/Local sync and the privacy scan read and write files only: no child process at all,
// and a repository's file names, ledger text and deny list never run a command.
const ROOT = join(SKILLS, "..");
test("sync, the standalone checker and privacy-scan never import child_process", () => {
  for (const f of ["scripts/sync.mjs", "scripts/check-sync-standalone.mjs", "evals/privacy-scan.mjs"]) {
    assert.doesNotMatch(readFileSync(join(ROOT, f), "utf8"), /child_process|\bspawn\b|\bexec(?:File)?(?:Sync)?\(/, f);
  }
});

test("sync, check-sync, promote and privacy-scan: names and text are data", () => {
  const dir = mkdtempSync(join(tmpdir(), "shell-safety-sync-"));
  try {
    const put = (rel, body) => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), body); };
    put(`.agents/local/playbooks/${P}.md`, `---\nwhen: ${P}\nextends: feature\n---\n- **After** slot: @verify run ${P}.\n`);
    put(".agents/local/privacy-deny.txt", `name: ${P}\nprefix: ${P}_\n`);
    put(".agents/local/feedback.jsonl", JSON.stringify({ id: "L-1", status: "confirmed", scope: "generic", class: P, observation: `The step ran ${P} as text.`, evidence: [P] }) + "\n");
    const node = (...args) => spawnSync("node", args, { cwd: dir, encoding: "utf8", timeout: 60000 });
    const sync = join(ROOT, "scripts/sync.mjs");
    for (const args of [[sync, "sync", dir, "--profile", "factory"], [sync, "check-sync", dir], [sync, "promote", dir, "L-1"],
      [join(dir, ".agents/vendor/check-sync.mjs")],
      [join(ROOT, "evals/privacy-scan.mjs"), dir, "--deny-file", join(dir, ".agents/local/privacy-deny.txt")]]) {
      const run = node(...args);
      assert.ok(run.status === 0 || run.status === 1, `${args[1]} crashed: ${run.stderr}`);
    }
    assert.equal(existsSync(join(dir, "MARK")), false, "a command in the repository's text ran");
    const vendored = readFileSync(join(dir, ".agents/vendor/check-sync.mjs"), "utf8");
    assert.doesNotMatch(vendored, /child_process|\bspawn\b|\bexec(?:File)?(?:Sync)?\(/, "the generated check-sync.mjs starts no process");
    assert.ok([...vendored.matchAll(/^import .* from "([^"]+)";$/gm)].every((m) => m[1].startsWith("node:")), "built-in modules only");
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
