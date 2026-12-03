### Perf issue

**Measure before you change anything. The number decides, not the guess.**

1. Open a worktree and a branch (the `feature` playbook's Worktree step).
2. Write the claim to test: which operation, how slow, at what data size, against what limit.
3. Baseline on the real path: run it several times and record the median and range, the data size
   and the commit (`principle-explain-the-number`). A number you cannot repeat is not a baseline.
4. Profile before you form a theory: a profiler, timing around the suspected parts, the query plan.
   Find what limits it: CPU, I/O, the database, the network, waiting on a lock.
5. Fix the limiter at its cause (`principle-fix-root-causes`), trying the cheapest first and
   stopping when the target is met: don't do the work; don't do it twice; do less; do it later; do
   it concurrently; do it cheaper. A change the measurement does not support does not ship.
6. Measure again the same way, alternating before and after. Report the change only with both
   medians and ranges; a gain inside the noise is "inconclusive".
7. Check nothing else broke: the targeted tests and the project's verify skill, if it has one
   (`principle-prove-it-works`). Then `busy-office:no-comments` and `busy-office:review`.
8. Land through the `feature` playbook's Final check, Explain and Land steps.

**Reply:** the claim, the limiter and how it was found, the before and after figures with their
method (Ran), and what else the change could touch.
