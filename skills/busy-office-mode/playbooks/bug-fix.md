### Bug fix

**See it fail before you touch it. Fix where it starts, not where it shows.**

1. Open a worktree and a branch, as in the `feature` playbook's Worktree step.
2. Reproduce the bug where it was reported, on the version the report names (`git merge-base
   --is-ancestor <commit> HEAD` shows whether a fix is already in). Write down the exact command or
   steps that fail, on the real app as `principles-verify#prove-it-works` says. Cannot reproduce it yet →
   run the `investigation` playbook until you can.
3. The failing path is still unclear → `busy-office:understand#how` over it.
4. Find the root cause (`principles-verify#fix-root-causes`): keep asking why until the answer is a line
   of code or a fact, not another symptom. If a diagnosis skill is installed (the user's or the
   project's), use it for this step. List every caller of the function you will change. A
   second fix built on the same belief has failed → `principles-verify#attack-the-premise`.
5. `@pre-build` Write a test that fails because of the bug, and watch it fail (Ran)
   (`principles-verify#test-behavior-not-implementation`).
6. Fix it once (`principles-verify#fix-root-causes`).
7. The fix touches something shared (callers, a wire format, stored data) →
   `busy-office:blast-radius`.
8. `@verify` Run the new test, the targeted tests and the reproduction again, on the real app
   (`principles-verify#prove-it-works`).
9. `@review-extra` `busy-office:review#no-comments`, then `busy-office:review` on the diff.
10. This mistake has happened before → `busy-office:correct`, so a third time cannot happen.
11. Land through the `feature` playbook's Final check, Explain and Land steps.

**Reply:** the reproduction, the root cause at its `file:line`, the test that failed before and
passes now (Ran), and what else the fix could reach.
