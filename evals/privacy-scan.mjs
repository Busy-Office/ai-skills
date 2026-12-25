#!/usr/bin/env node
// Privacy scan: nothing private leaves a repository through a shared skill.
//
//   node evals/privacy-scan.mjs [path ...] [--deny-file <file>] [--skip-tests]   # scan files or folders
//   node evals/privacy-scan.mjs --self-test                       # prove it catches what it should
//
// It flags, line by line:
//   - home paths:   /Users/<name>/, /home/<name>/, C:\Users\<name>\ (placeholders such as
//                   /Users/you or /home/user are allowed);
//   - secrets:      private key blocks, cloud and API key shapes, `key = "<long value>"`;
//   - emails:       any address outside example domains and noreply addresses;
//   - deny names:   private repository or product names, from a deny file;
//   - deny prefixes: internal table prefixes, from the same deny file.
//
// The deny list is never written into this repository: it lives in the scanned repository's
// .agents/local/privacy-deny.txt (or --deny-file), one entry per line:
//   name:<private repo or product name>
//   prefix:<table prefix, e.g. acme_>
// Lines starting with # are comments. It reads files only; it runs no command.

import { readFileSync, readdirSync, existsSync, statSync, realpathSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const PLACEHOLDER_USERS = new Set(["you", "user", "username", "me", "name", "runner", "shared", "<user>", "<you>", "<name>", "..."]);
const SECRET_PATTERNS = [
  ["private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["aws key", /\bAKIA[0-9A-Z]{16}\b/],
  ["github token", /\bgh[pousr]_[A-Za-z0-9]{30,}\b/],
  ["api key", /\bsk-[A-Za-z0-9_-]{20,}\b/],
  ["slack token", /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/],
  ["assigned secret", /\b(?:api[_-]?key|secret|token|password|passwd)\b["']?\s*[:=]\s*["'][A-Za-z0-9/+_.-]{16,}["']/i],
];
const EMAIL = /\b[A-Za-z0-9._%+-]+@([A-Za-z0-9-]+\.)+[A-Za-z]{2,}\b/g;
const SAFE_EMAIL = /@(?:example\.(?:com|org|net)|users\.noreply\.github\.com|noreply\.[a-z.]+|[a-z0-9.-]+\.(?:invalid|test|example|localhost|local))$|^noreply@/i;
const SKIP_DIRS = new Set([".git", "node_modules"]);
// With --skip-tests: test data holds fake secrets on purpose.
const TEST_DIRS = new Set(["test", "tests", "fixtures"]);
const TEST_FILE = /\.test\.m?js$|(^|\/)privacy-scan\.mjs$/;
const BINARY = /\.(png|gif|jpe?g|webp|ico|pdf|woff2?|zip|gz)$/i;

export function readDenyList(text = "") {
  const deny = { names: [], prefixes: [] };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const m = line.match(/^(name|prefix):\s*(\S.*)$/);
    if (m) (m[1] === "name" ? deny.names : deny.prefixes).push(m[2].trim());
  }
  return deny;
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function scanText(text, deny = { names: [], prefixes: [] }) {
  const findings = [];
  const nameRes = deny.names.map((n) => [n, new RegExp(`(?<![A-Za-z0-9])${escape(n)}(?![A-Za-z0-9])`, "i")]);
  const prefixRes = deny.prefixes.map((p) => [p, new RegExp(`(?<![A-Za-z0-9_])${escape(p)}[a-z0-9_]+`, "i")]);
  text.split("\n").forEach((line, i) => {
    const at = i + 1;
    for (const m of line.matchAll(/(?:(?<![\w.~-])\/Users\/|(?<![\w.~-])\/home\/|\b[A-Za-z]:\\Users\\)([^/\\\s`'"<>)]+)/g)) {
      if (!PLACEHOLDER_USERS.has(m[1].toLowerCase())) findings.push({ line: at, kind: "home path", match: m[0] });
    }
    for (const [kind, re] of SECRET_PATTERNS) {
      const m = line.match(re);
      if (m) findings.push({ line: at, kind, match: m[0].slice(0, 12) + "…" });
    }
    for (const m of line.matchAll(EMAIL)) {
      if (!SAFE_EMAIL.test(m[0])) findings.push({ line: at, kind: "email", match: m[0] });
    }
    for (const [n, re] of nameRes) if (re.test(line)) findings.push({ line: at, kind: "private name", match: n });
    for (const [p, re] of prefixRes) {
      const m = line.match(re);
      if (m) findings.push({ line: at, kind: "table prefix", match: m[0] });
    }
  });
  return findings;
}

export function scanPaths(paths, deny, { skipTests = false } = {}) {
  const out = [];
  const visit = (p, base) => {
    const st = statSync(p);
    if (st.isDirectory()) {
      for (const e of readdirSync(p).sort()) {
        if (SKIP_DIRS.has(e) || (skipTests && TEST_DIRS.has(e))) continue;
        visit(join(p, e), base);
      }
      return;
    }
    if (!st.isFile() || BINARY.test(p) || (skipTests && TEST_FILE.test(p))) return;
    for (const f of scanText(readFileSync(p, "utf8"), deny)) out.push({ file: relative(base, p) || p, ...f });
  };
  for (const p of paths) visit(p, process.cwd());
  return out;
}

function selfTest() {
  const deny = readDenyList("# test list\nname: acme-ledger\nprefix: acme_\n");
  const cases = [
    ["a private home path", "see /Users/jdoe/Projects/app/README.md", "home path"],
    ["a Linux home path", "cd /home/alice/src", "home path"],
    ["a Windows home path", "C:\\Users\\bob\\repo", "home path"],
    ["a private key block", "-----BEGIN OPENSSH PRIVATE KEY-----", "private key"],
    ["an AWS key", "AKIAABCDEFGHIJKLMNOP", "aws key"],
    ["a GitHub token", "ghp_" + "a".repeat(36), "github token"],
    ["an assigned secret", 'api_key = "abcdEFGH1234ijklMNOP"', "assigned secret"],
    ["a personal email", "mail jane.doe@corp.io for access", "email"],
    ["a deny-listed name", "clone Acme-Ledger first", "private name"],
    ["a deny-listed table prefix", "select * from acme_invoices", "table prefix"],
  ];
  const clean = [
    ["a placeholder home path", "ln -s ~/x /Users/you/.claude/skills/x"],
    ["an example email", "git -c user.email=t@example.com commit"],
    ["a noreply email", "Co-authored-by: Bot <1+bot@users.noreply.github.com>"],
    ["a reserved test domain", "dev@example.invalid and db@host.local"],
    ["a relative path with a home folder", "treat skills/x/fixtures/home/claude/ as ~/.claude"],
    ["a name inside a longer word", "acme-ledgers-public is someone else's"],
    ["plain prose about keys", "the API key is empty until you set it"],
  ];
  let bad = 0;
  for (const [label, text, kind] of cases) {
    const ok = scanText(text, deny).some((f) => f.kind === kind);
    if (!ok) bad++;
    console.log(`${ok ? "✓" : "✗"} flags ${label}`);
  }
  for (const [label, text] of clean) {
    const f = scanText(text, deny);
    if (f.length) bad++;
    console.log(`${f.length ? "✗" : "✓"} passes ${label}${f.length ? ` (got ${f.map((x) => x.kind).join(", ")})` : ""}`);
  }
  const n = cases.length + clean.length;
  console.log(`privacy-scan self-test: ${n - bad}/${n} passed`);
  return bad ? 1 : 0;
}

let direct = false;
try { direct = realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1]); } catch {}
if (direct) {
  const args = process.argv.slice(2);
  if (args.includes("--self-test")) process.exitCode = selfTest();
  else {
    const di = args.indexOf("--deny-file");
    const denyFile = di >= 0 ? args[di + 1] : ".agents/local/privacy-deny.txt";
    const deny = readDenyList(existsSync(denyFile) ? readFileSync(denyFile, "utf8") : "");
    const paths = args.filter((a, i) => !a.startsWith("--") && !(di >= 0 && i === di + 1));
    const findings = scanPaths(paths.length ? paths : ["."], deny, { skipTests: args.includes("--skip-tests") });
    for (const f of findings) console.log(`${f.file}:${f.line}: ${f.kind}: ${f.match}`);
    console.log(findings.length ? `✗ ${findings.length} privacy findings` : "✓ privacy scan clean");
    process.exitCode = findings.length ? 1 : 0;
  }
}
