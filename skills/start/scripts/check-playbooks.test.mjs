import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkPlaybooks, checkBundledSlots, SLOTS } from "./check-playbooks.mjs";

const repo = (files) => {
  const root = mkdtempSync(join(tmpdir(), "pb-"));
  mkdirSync(join(root, ".agents/playbooks/directory-named.md"), { recursive: true });
  for (const [name, text] of Object.entries(files)) writeFileSync(join(root, ".agents/playbooks", name), text);
  return root;
};
const ext = (base, body) => `---\nextends: ${base}\nwhen: x\n---\n${body}\n`;

test("an anchor quoting a bundled step passes; a standalone file's changes and a directory named *.md are ignored", () => {
  const root = repo({
    "feature.md": ext("feature", '- **After** "Open a worktree and a branch for the batch" add a ticket.'),
    "own.md": '---\nwhen: a request only this repository has\n---\n1. A step of its own.',
  });
  assert.deepEqual(checkPlaybooks(root), []);
});

test("a stale anchor, an unknown base and an unquoted change are each reported", () => {
  const root = repo({
    "a.md": ext("feature", '- **Replace** "words no playbook has" with x'),
    "b.md": ext("no-such-playbook", "text"),
    "c.md": ext("feature", "- **After** step 3, do x"),
  });
  const out = checkPlaybooks(root).join("\n");
  assert.match(out, /a\.md: "words no playbook has" is not in any playbook it extends/);
  assert.match(out, /b\.md: extends `no-such-playbook`/);
  assert.match(out, /c\.md: a change has no straight-quoted step text or slot/);
});

test("a project playbook with no when: is reported, with or without extends", () => {
  const root = repo({
    "bare.md": "# no frontmatter\n1. a step",
    "empty.md": "---\nwhen:\n---\n1. a step",
    "ext.md": '---\nextends: feature\n---\n- **After** "Open a worktree and a branch for the batch" add a ticket.',
    "ok.md": "---\nwhen: a request only this repository has\n---\n1. a step",
  });
  const out = checkPlaybooks(root);
  assert.deepEqual(out.map((l) => l.split(":")[0]).sort(), [".agents/playbooks/bare.md", ".agents/playbooks/empty.md", ".agents/playbooks/ext.md"]);
  assert.ok(out.every((l) => l.includes("no `when:` frontmatter")));
});

test("changes without extends are reported; extends as a YAML list is read", () => {
  const root = repo({
    "a.md": '---\nwhen: x\n---\n- **After** "Open a worktree and a branch for the batch" add a ticket.\n',
    "b.md": ext("[feature]", '- **After** "Open a worktree and a branch for the batch" add a ticket.'),
  });
  const out = checkPlaybooks(root).join("\n");
  assert.match(out, /a\.md: it changes bundled steps but its frontmatter has no "extends:" line/);
  assert.doesNotMatch(out, /b\.md/);
});

test("a slot override names a slot of the playbook it extends; unknown or absent slots are reported", () => {
  const root = repo({
    "ok.md": ext("feature", "- **After** slot: @verify run the contract tests.\n- **Replace** slot: @pre-land run ./land --check."),
    "unknown.md": ext("feature", "- **Before** slot: @deploy ship it."),
    "absent.md": ext("bug-fix", "- **In** slot: @land use the land script."),
  });
  const out = checkPlaybooks(root).join("\n");
  assert.doesNotMatch(out, /ok\.md/);
  assert.match(out, /unknown\.md: slot @deploy is not a known slot/);
  assert.match(out, /absent\.md: slot @land is not in any playbook it extends/);
});

test("bundled playbooks use only known slots, each once; feature and landing carry the landing slots", () => {
  assert.deepEqual(checkBundledSlots(), []);
  const root = mkdtempSync(join(tmpdir(), "pb-bundled-"));
  writeFileSync(join(root, "x.md"), "1. `@verify` a\n2. `@verify` b\n3. `@ship` c\n");
  const out = checkBundledSlots(root).join("\n");
  assert.match(out, /x\.md: `@verify` marks more than one step/);
  assert.match(out, /x\.md: `@ship` is not a known slot/);
  assert.deepEqual(SLOTS, ["@pre-build", "@verify", "@review-extra", "@pre-land", "@land"]);
});
