### Refactor

**Better structure, same behavior. "Same" needs proof.**

1. Open a worktree and a branch, as in the `feature` playbook's Worktree step.
2. Describe the target structure and the reason for it in one paragraph. Remove before you add
   (`principles-design#subtract-before-you-add`).
3. Pin today's behavior: the tests that cover it, run green (Ran). Coverage is thin → write
   characterization tests and get them green before changing anything.
4. `@pre-build` `busy-office:blast-radius` on what the refactor moves: callers, exports, stored formats.
5. Move in small steps, each ending green. Migrate the callers and delete the old path in the same
   batch.
6. `@verify` Parity: the same tests, unedited, still green. A test you had to edit marks a behavior change;
   name it and land it separately (its own batch, `branch-and-land`). Check the real app before and after
   (`principles-verify#prove-it-works`).
7. `@review-extra` `busy-office:review#no-comments`, then `busy-office:review` on the diff, judged against "no behavior change".
8. Land through the `feature` playbook's Final check, Explain and Land steps.

**Reply:** the structure before and after in two lines, the parity evidence (Ran), the net change
in lines, and any behavior change found.
