### Bug fix

**See it fail before you touch it. Fix where it starts, not where it shows.**

1. Open a worktree and a branch, as in the `feature` playbook's Worktree step.
2. Reproduce the bug where it was reported. Write down the exact command or steps that fail. If
   the project has a verify skill, use it on the real app (`principle-prove-it-works`). Cannot
   reproduce it yet → run the `investigation` playbook until you can.
3. The failing path is still unclear → `busy-office:how` over it.
4. Find the root cause (`principle-fix-root-causes`): keep asking why until the answer is a line
   of code or a fact, not another symptom. List every caller of the function you will change. A
   second fix built on the same belief has failed → `principle-attack-the-premise`.
5. Write a test that fails because of the bug, and watch it fail (Ran)
   (`principle-test-behavior-not-implementation`).
6. Fix it once, at the point every caller passes through.
7. The fix touches something shared (callers, a wire format, stored data) →
   `busy-office:blast-radius`.
8. Run the new test, the targeted tests and the reproduction again, with the verify skill if the
   project has one. Then `busy-office:review` on the diff.
9. This mistake has happened before → `busy-office:correct`, so a third time cannot happen.
10. Land through the `feature` playbook's Final check, Explain and Land steps.

**Reply:** the reproduction, the root cause at its `file:line`, the test that failed before and
passes now (Ran), and what else the fix could reach.
