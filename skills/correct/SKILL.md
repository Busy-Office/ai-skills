---
name: correct
description: "Use for /correct, \"agents keep doing X\", a correction given twice, or a repeated repository mistake handed over by retro. Makes the mistake one agents cannot make, at the highest level that works, each check proven to fail on a real past mistake. Not for loop design (loop-doctor) or personal preferences (automate-me)."
---

# Correct

**Use it** when the user keeps correcting agents in a repository for the same mistake, on "/correct"
or "agents keep doing X", or when `retro` hands over a mistake that repeats in this repository.
Change the repository so the next agent cannot make the mistake.

Assume every contributor is an agent that sees only the files it opened, copies the nearest example
and takes the shortest path that compiles. Design the repository so a change that looks right from
one file is right for the whole repository.

## Steps

1. **Find the mistake classes.** Read, in this order:
   - the corrections on record: the user's feedback memories for this workspace, the mistakes
     `retro` handed over, and, if the user keeps one, their decision log's corrections, wherever
     their rules name it (`grep` by topic; `automate-me`'s `references/decision-log.md` gives its
     usual format);
   - recent commits, reverts and fix-ups (`git log`, `git log --grep=revert -i`), and the diffs that
     undid an agent's change;
   - the agent instruction files (`CLAUDE.md`, `AGENTS.md`, skills) and code comments that explain a
     workaround.

   Group the mistakes into classes. A class counts once it has happened **twice**. Name each with its
   evidence: the commits or `file:line` where it happened.
2. **Pick the level for each class.** Use the highest level of the ladder in
   `principle-encode-lessons-in-structure` that works: architecture, then a type, then a check, then
   a test, prose last. Say why each higher level did not work before you settle on a lower one.
   Particular to this skill:
   - architecture includes hiding internals so the wrong import fails, and replacing a hand-synced
     list with one source of truth;
   - a check's error names the file, type or function to use instead;
   - when the bad pattern is already common, the check fails only when a change adds more;
   - fix or delete any test that still passes when its behaviour breaks, or fails when only the
     internals change.
3. **Test the existing check first.** When the repository already has a check for the class, run it
   at a commit where the mistake happened and paste its output. A rule is enforced only if that check
   fails there. One that passes is a repeat that nothing enforces.
4. **Fix the most frequent classes first**, one commit each.
5. **Prove each new check fails on a real past mistake.** Take a commit where the mistake happened
   (or re-apply it in a scratch worktree), run the check there and paste its failing output. A check
   never seen to fail is a guess. Then run it on the fixed tree and paste it passing. Run the same
   command the repository's gate runs: a check that runs only locally, or only in CI, is half a
   check.
6. **Exceptions** go on the offending line, each with a reason, an expiry date and the user's
   approval. The check itself fails on an expired exception.
7. **Keep the rule table.** The repository's agent instruction file pairs each rule with what
   enforces it (the architecture, type, check or test). When the user corrects you, fix the mistake
   and add the rule. A rule already there with nothing enforcing it is a repeat: fix it at the
   highest level in the same change. Drop a rule once its mistake can no longer happen.
8. **Land it** through the repository's own landing flow, as its instructions describe it. Do not
   push, open a pull request or tag unless the repository's rules and the user say so.

For a second opinion before you call a class closed, `jev` can judge it (for example
`jev judge completion` with the failing and passing check output attached), if it is installed and
the repository is allowed. It is optional and advisory.

**Reply:** `references/report-template.md`, exactly: each class with its evidence, the level picked
and why a higher one did not work, the proof that the check fails on the past mistake, and the
rule-table rows added or dropped.

---

Adapted from pstack's `correct` (MIT, © 2026 Lauren Tan; Claude Code port © 2026 Michael Denyer); see [NOTICE.md](../../NOTICE.md).
