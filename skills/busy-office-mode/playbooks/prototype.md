### Prototype

**When running something can show the answer, do not ask the user. Build a throwaway, look, then
decide.**

1. Name the single decision the prototype settles: a behavior, a timing, a layout or an approach.
   No decision → no prototype; use `feature`.
2. Confirm it is a fact, not a preference (`principle-decide-at-the-right-level`): an outcome a run
   would show. A matter of taste or product judgment that no run settles goes to the user as a
   question with a recommendation.
3. Build it in a scratch folder outside the source tree: the smallest script, page or query that
   shows the answer. No tests, no abstractions, nothing the real build will reuse.
4. Several candidates → build each the same way and run them side by side on the same input.
5. Observe on the real surface: print it, time it, screenshot it. The observation is the evidence
   (Ran); a guess at what it would show is not.
6. Decide, then hand the chosen direction to `feature` or `bug-fix` for the real build. Delete the
   scratch, or say where it is and that it is throwaway.

**Reply:** the decision, the candidates, what each run showed (Ran), the choice and its reason, and
the scratch path.
