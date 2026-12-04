import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkRuleTests } from "./check-rule-tests.mjs";

const repo = (files) => {
  const root = mkdtempSync(join(tmpdir(), "fd-"));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(root, dirname(path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
};

const design = [
  "# Receivables",
  "## Rules",
  "- **AR-R1** (settled: the tax law) An invoice is numbered without gaps.",
  "- **AR-R2** (default: two products agree) A credit note may not exceed its invoice.",
  "- **AR-R3** (open) Who may write off a balance.",
  "| AR-R4 | settled | A posted invoice is never edited; see AR-R1. |",
].join("\n");

test("every settled and default rule cited by a test title passes; an open rule needs none", () => {
  const root = repo({
    "docs/design/receivables.md": design,
    "src/invoice.test.js": 'test("AR-R1 numbers without gaps", () => {});\ntest("AR-R2 caps the credit", () => {});',
    "tests/posting.py": 'def test_ar_r4():\n    """AR-R4 a posted invoice is final"""',
  });
  assert.deepEqual(checkRuleTests(root), []);
});

test("a rule with no test, a test citing an undefined id, and a duplicate id are each reported", () => {
  const root = repo({
    "docs/design/receivables.md": design,
    "docs/design/payables.md": "## Rules\n- **AR-R2** (settled) defined again\n- **AP-R1** (settled) a bill matches its order",
    "src/invoice.test.js": 'test("AR-R1 numbers without gaps", () => {});\ntest("AR-R9 a rule that was dropped", () => {});',
    "src/invoice.js": "// AR-R4 mentioned in code, not in a test",
  });
  const out = checkRuleTests(root).join("\n");
  assert.match(out, /receivables\.md:4: AR-R2 is already defined at docs\/design\/payables\.md:2/);
  assert.match(out, /rule AR-R2 has no test that cites it/);
  assert.match(out, /rule AR-R4 has no test that cites it/);
  assert.match(out, /rule AP-R1 has no test that cites it/);
  assert.match(out, /src\/invoice\.test\.js: cites AR-R9, which no design defines/);
  assert.doesNotMatch(out, /AR-R3/);
});

test("a per-package design path is read when passed; the default path is then ignored", () => {
  const root = repo({
    "packages/billing/design.md": "## Rules\n- **BI-R1** (settled) a bill has one currency",
    "docs/design/other.md": "## Rules\n- **OT-R1** (settled) not in scope",
    "packages/billing/bill.spec.ts": 'it("BI-R1 one currency", () => {});',
  });
  assert.deepEqual(checkRuleTests(root, { design: ["packages/billing/design.md"] }), []);
});

test("ids in the Acceptance table and Open points are not definitions; open and dropped rules need no test", () => {
  const root = repo({
    "docs/design/receivables.md": [
      "# Receivables",
      "## Flows",
      "- AR-R1 applies when an invoice is posted.",
      "## Rules",
      "- **AR-R1** (settled: the tax law) An invoice is numbered without gaps.",
      "- **AR-R2** (default: two products agree) A credit note may not exceed its invoice.",
      "- **AR-R3** (open) Who may write off a balance.",
      "| AR-R4 | open | Who may reopen a period. |",
      "- ~~**AR-R5** (settled) A dropped rule.~~",
      "## Acceptance",
      "| rule | test |",
      "|---|---|",
      "| AR-R1 | numbers without gaps |",
      "| AR-R2 | caps the credit |",
      "| AR-R3 | open |",
      "## Open points",
      "1. AR-R3 (open) Who may write off? Recommend: a manager.",
      "2. AR-R4 (open) Who may reopen? Recommend: the controller.",
    ].join("\n"),
    "src/invoice.test.js": 'test("AR-R1 numbers without gaps", () => {});\ntest("AR-R2 caps the credit", () => {});',
  });
  assert.deepEqual(checkRuleTests(root), []);
});

test("a design path that does not exist, or a flag with no value, fails with a message", () => {
  const script = join(dirname(fileURLToPath(import.meta.url)), "check-rule-tests.mjs");
  const root = repo({ "README.md": "x" });
  const missing = spawnSync(process.execPath, [script, "--design", "docs/nope"], { cwd: root, encoding: "utf8" });
  assert.notEqual(missing.status, 0);
  assert.match(missing.stderr, /docs\/nope: no such file or directory/);
  const bare = spawnSync(process.execPath, [script, "--design"], { cwd: root, encoding: "utf8" });
  assert.notEqual(bare.status, 0);
  assert.match(bare.stderr, /--design needs a value\nusage:/);
  assert.doesNotMatch(bare.stderr, /TypeError/);
});
