---
name: correct
description: "Use for /correct, \"agents keep doing X\", \"I already told you\", or a repeated mistake that retro hands over. Changes the repository so agents cannot repeat it; each new check fails on a real past instance. Not for finding lessons in a session (retro), loop design (loop-audit#doctor) or preferences (automate-me)."
disable-model-invocation: true
---

# Correct

Make a mistake agents keep repeating in one repository fail the gate, or impossible to write.

Picture the next contributor as an agent that sees only the files it opened, copies the closest
example and takes the shortest path that compiles. A change that looks right from one file must be
right for the whole repository.

The ladder (architecture, type, check, test, prose) and why it beats a rule in prose live in
`principles-output#encode-lessons-in-structure`. This skill is the procedure that applies it.

## Steps

1. **Collect the mistakes.** Read the corrections on record: the user's feedback memories for this
   workspace, what `retro` handed over, and the decision log if the user keeps one. Then
   read reverts and fix-up commits (`git log --grep=revert -i`, the diffs that undid an agent's
   change), the agent instruction files, and code comments that explain a workaround.
   **Done when:** every mistake has its evidence: a commit or a `file:line`.
2. **Group them into classes.** A class needs two occurrences. A mistake seen once is noted and
   left alone. A personal preference (tone, reply length) is not a repository rule; leave it to
   `automate-me`.
   **Done when:** each class has a name, a count and its evidence.
3. **Run the existing check first.** If the repository already has a check for the class, run it at
   a commit where the mistake happened and paste the output. If it passes there, the rule is
   unenforced, whatever the rule table says.
   **Done when:** each existing check has a pasted run.
4. **Pick the level.** Take the highest rung of the principle's ladder that works, and say why each
   higher rung did not. Specific to repositories:
   - Architecture includes hiding internals so the wrong import fails to resolve, and replacing a
     hand-synced list with one source.
   - A check's error names what to use instead.
   - A lint rule flags the shapes it can see; review catches the rest, and the rule says which is
     which. Each message ends with the fix (`path:line: what — fix`). Prove it red first on a real
     violation, with a set of look-alikes that must pass. Keep the lint within its speed budget.
   - If the bad pattern is already common, fail only when a change adds a new instance.
   - A test that passes when the behavior breaks, or fails when only internals change, gets fixed
     or deleted (`principles-verify#test-behavior-not-implementation`).
   **Done when:** each class has a level and a reason for every rung above it.
5. **Fix the most frequent class first**, each class a separate landing (its own batch), on a work
   branch. **Done when:** each fix is committed on its branch.
6. **Prove it.** Check out a commit where the mistake happened, or re-apply its change in a scratch
   worktree. Run the gate's own command (not the check script alone) and paste the failure. Then
   run it on the fixed tree and paste the pass. A check you never saw fail is a guess. Every form
   the mistake took in the past must fail.
   **Done when:** both outputs are pasted from the gate's command.
7. **Allow exceptions only on the line.** Each one carries a reason, an expiry date and the user's
   approval. The check fails once an exception expires.
   **Done when:** every exception has all three, or there are none.
8. **Update the rule table.** The repository's agent instruction file pairs each rule with what
   enforces it. Add or update the row. Drop the prose line once the structure makes the mistake
   impossible. A rule row with nothing enforcing it is itself a repeat: fix it in this change.
   **Done when:** each class has a row naming its enforcer.
9. **Land it** the way the repository's instructions say. Push, open a pull request or tag only
   when those rules and the user allow it.
   **Done when:** the gate is green on the branch and the reply says what was not pushed.

For an optional second opinion before closing a class, `jev` can judge it (for example
`jev judge completion` with the failing and passing output attached), if it is installed and
allowed for the repository.

**Reply:** `references/report-template.md`, exactly: each class with its evidence, the level and
why no higher one worked, the failing and passing proof, and the rule-table rows changed.

---

Adapted from pstack's `correct` (MIT, © 2026 Lauren Tan; Claude Code port © 2026 Michael Denyer); see [NOTICE.md](../../NOTICE.md).
