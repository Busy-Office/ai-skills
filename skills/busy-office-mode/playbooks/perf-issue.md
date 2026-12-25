### Perf issue

**Measure first. A number decides the fix, not a hunch.**

1. Open a worktree and a branch, as in the `feature` playbook's Worktree step.
2. State the claim under test: which operation, how slow, at what data size, against what limit.
3. Take a baseline on the real path. Run it several times; record the median, the range, the data
   size and the commit (`principles-verify#explain-the-number`). A figure you cannot repeat is no baseline.
4. `@pre-build` Profile before you guess: a profiler, timers around the suspect parts, the query plan. Name the
   limiter: CPU, I/O, the database, the network, or waiting on a lock.
5. Fix the limiter at its cause (`principles-verify#fix-root-causes`). Try the cheapest move first and stop
   once the target is met: skip the work, stop doing it twice, do less, do it later, do it in
   parallel, do it cheaper. A change the numbers do not back does not ship.
6. Measure again the same way, alternating before and after. Report a change only with both
   medians and both ranges. A gain inside the noise is "inconclusive".
7. `@verify` Check nothing else broke: the targeted tests, and the real app
   (`principles-verify#prove-it-works`).
8. `@review-extra` `busy-office:review#no-comments`, then `busy-office:review` on the diff.
9. Land through the `feature` playbook's Final check, Explain and Land steps.

**Reply:** the claim, the limiter and how you found it, the before and after figures with their
method (Ran), and what else the change could reach.
