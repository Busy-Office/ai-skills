### Landing

**Only the tip the user approved lands. The full suite runs once per batch.**

Wherever a step says "run the full suite again", run it alone, on that tip
(`principles-control#guard-the-machine`).

1. Squash, then rebase onto the main branch (`solo-flow`, or the repository's own step if it has
   one), so the tip the user sees is the tip that lands. A conflict → resolve it on the work branch
   so both sides keep their intent, run the targeted tests, and say in the explanation what you
   resolved.
2. `@pre-land` Main has moved since the `feature` playbook's Final check → run the full suite again. Otherwise
   that check stands.
3. Ask one yes/no about that exact tip, with the explanation
   (`decision#decide-at-the-right-level`). Whether it gets an explain page: "When one is due"
   in [references/explain-page.md](../references/explain-page.md). Anything committed after the
   ask → ask again.
4. `@land` On the yes, land that tip: through the repository's own landing step if it has one (e.g. a land
   script), otherwise by fast-forwarding the main branch. Main moved after the yes → rebase again;
   the change must match the approved one exactly (`git range-diff` shows no difference), or ask
   again. Run the full suite again only if the rebase moved the tip.
5. Push only when the repository's rules and the user both say so.
6. Clean up: remove the worktree, delete the work branch, update the queue item.

**Reply:** the landed commit, the full suite (Ran, or the Final check it relies on), what was
cleaned up, and anything not pushed.
