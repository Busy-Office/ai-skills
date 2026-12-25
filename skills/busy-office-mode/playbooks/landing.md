### Landing

**Only the tip the user approved lands. The full suite runs once per batch.**

Wherever a step says "run the full suite again", run it alone, on that tip
(`principles-control#guard-the-machine`).

1. Squash, then rebase onto the main branch (`branch-and-land`, or the repository's own step if it has
   one), so the tip the user sees is the tip that lands. A conflict → resolve it on the work branch
   so both sides keep their intent, run the targeted tests, and say in the explanation what you
   resolved.
2. `@pre-land` Main has moved since the `feature` playbook's Final check → run the full suite again. Otherwise
   that check stands.
3. Ask one yes/no about that exact tip, with the explanation
   (`decision#decide-at-the-right-level`). Whether it gets an explain page: "When one is due"
   in [references/explain-page.md](../references/explain-page.md). Anything committed after the
   ask → ask again.
4. `@land` On the yes, land that tip, and only with two receipts pinned to its SHA: a fresh full-suite
   pass on it and an independent reviewer's verdict on it (`principles-verify#fresh-reviewer`). A
   receipt for an older SHA counts only when `git range-diff` shows no change since. Missing either
   → refuse, and say which. Land through the repository's own landing step if it has one (e.g. a land
   script), otherwise by fast-forwarding the main branch. Main moved after the yes → rebase again;
   the change must match the approved one exactly (`git range-diff` shows no difference), or ask
   again. Run the full suite again only if the rebase moved the tip.
5. Push only when the repository's rules and the user both say so.
6. Clean up: remove the worktree, delete the work branch, update the queue item.

**A stack: several branches ready at once.** Order them bottom-up (dependencies first, else oldest
first). The ask in step 3 names every tip in that order. Then, for each branch from the bottom:

1. Clear its blockers in this order: conflicts with the current main, then open review notes, then
   failing tests. A blocker that cannot be cleared stops the stack here.
2. Verify it fresh on main: rebase onto the main that already holds the branches landed below it,
   then run the full suite alone on that tip and get its reviewer verdict pinned to that SHA.
3. Land it as in step 4, then go to the next branch.

Stop at the first branch that fails any step: only the unbroken passing prefix lands, from the
bottom up. The failing branch and every branch above it stay unlanded and are reported with their
blocker. A tip that moved after the ask is asked again.

**Reply:** the landed commit (for a stack, each landed SHA in order and the first branch that
stopped it, with its blocker), the full suite and reviewer receipts per SHA (Ran, or the Final
check it relies on), what was cleaned up, and anything not pushed.
