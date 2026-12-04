import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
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
    "docs/design/payables.md": "- **AR-R2** (settled) defined again\n- **AP-R1** (settled) a bill matches its order",
    "src/invoice.test.js": 'test("AR-R1 numbers without gaps", () => {});\ntest("AR-R9 a rule that was dropped", () => {});',
    "src/invoice.js": "// AR-R4 mentioned in code, not in a test",
  });
  const out = checkRuleTests(root).join("\n");
  assert.match(out, /receivables\.md:4: AR-R2 is already defined at docs\/design\/payables\.md:1/);
  assert.match(out, /rule AR-R2 has no test that cites it/);
  assert.match(out, /rule AR-R4 has no test that cites it/);
  assert.match(out, /rule AP-R1 has no test that cites it/);
  assert.match(out, /src\/invoice\.test\.js: cites AR-R9, which no design defines/);
  assert.doesNotMatch(out, /AR-R3/);
});

test("a per-package design path is read when passed; the default path is then ignored", () => {
  const root = repo({
    "packages/billing/design.md": "- **BI-R1** (settled) a bill has one currency",
    "docs/design/other.md": "- **OT-R1** (settled) not in scope",
    "packages/billing/bill.spec.ts": 'it("BI-R1 one currency", () => {});',
  });
  assert.deepEqual(checkRuleTests(root, { design: ["packages/billing/design.md"] }), []);
});
