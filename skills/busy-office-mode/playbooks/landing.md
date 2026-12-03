### Landing

**Only the approved tip lands. The full suite runs once per batch.**

Wherever a step says "run the full suite again", run it alone, on that tip
(`principle-guard-the-machine`).

1. Squash, then rebase onto the main branch (`solo-flow`, or the repository's own step if it has
   one), so the tip the user sees is the tip that lands. A conflict → resolve it on the work branch,
   keeping both sides' intent; run the targeted tests, and say in the explanation what you resolved.
2. Main moved since the `feature` playbook's Final check → run the full suite again. Otherwise that
   check stands.
3. Ask one yes/no about that exact tip, with the explanation (`principle-decide-at-the-right-level`).
   Anything committed since → ask again.
4. On the yes, land that tip: the repository's own landing step, if it has one (e.g. a land
   script); otherwise fast-forward the main branch. Main moved after the yes → rebase again. The
   change must be identical to the approved one (`git range-diff` shows no difference), or ask
   again. Then run the full suite again.
5. Push only when the repository's rules and the user say so.
6. Clean up: remove the worktree, delete the work branch, update the queue item.

**Reply:** the landed commit, the full suite (Ran, or the Final check it relies on), what was
cleaned up, and anything not pushed.
