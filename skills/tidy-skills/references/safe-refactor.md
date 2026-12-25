# Safe refactor

Detail for `tidy-skills`. The checklist for applying one verdict the user approved: a merge, split,
rename, dissolve or delete. One verdict per batch, on a work branch (`branch-and-land`).

1. **Baseline first.** On the untouched branch, run the library's checks one at a time and keep the
   exact output: its tests, the consistency check, the visibility check, every script's
   `--self-test`, and the trigger prompts for the skills involved. **Done when:** each has a pasted
   result.
2. **Keep what proves the skill.** Move, never drop: scripts, fixtures, gauntlets (bar, rounds,
   evals, critic), bar-check specs, shell-safety cases and references. A merged skill keeps each old
   skill's tree as a mode folder or reference so relative paths still hold. A file the move cannot
   keep is named in the reply with the coverage it carried. **Done when:** every old file has a new
   path or a named reason.
3. **Rewrite every reference in the same change:** each `<skill>#<part>`, `busy-office:<skill>`,
   script path, index row, README row and manifest description. Old names stay only in history
   (the changelog, evals history, rounds files); retire them in the consistency check's list.
   **Done when:** the consistency check finds no dangling name.
4. **Keep credit.** A skill adapted from upstream work keeps its license credit, with a note of its
   new path in the notice file. **Done when:** the notice names the new path.
5. **Re-run the baseline** and compare line by line: the same tests pass, the same self-tests pass,
   startup description characters stay within budget, and no trigger moved unexpectedly. A changed
   count is explained, never waved through (`principles-verify#explain-the-number`). **Done when:**
   every difference has its reason.
6. **Fresh cross-family review** of the diff against the approved verdict (`review`, a reviewer on
   another model family): nothing dropped, nothing widened, every reference resolves.
   **Done when:** the review is clean or its findings are fixed.

**Reply:** the verdict applied, the files moved and kept, the references rewritten, the baseline
before and after, and the review's result.
