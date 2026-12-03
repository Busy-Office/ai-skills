### Prototype

**A fact you can observe is not the user's question. Build the throwaway, look, then decide.**

1. Name the one decision the prototype settles: which behaviour, timing, layout or approach. No
   decision → no prototype; use `feature`.
2. Check it is a fact, not a preference (`principle-decide-at-the-right-level`): an outcome you
   could watch by running something. A taste or product call that no run can settle goes to the
   user as a question, with a recommendation.
3. Build it in a scratch directory outside the source tree: the smallest script, page or query
   that shows the answer. No tests, no abstractions, nothing the real build reuses.
4. Two or more candidates → build each the same way and run them on the same input, side by side.
5. Observe on the real surface: print the output, time it, screenshot it. The observation is the
   evidence (Ran); a guess about what it would show is not.
6. Decide, and hand the chosen direction to `feature` or `bug-fix` for the real build. Delete the
   scratch, or say where it is and that it is throwaway.

**Reply:** the decision, the candidates, what each run showed (Ran), the choice and why, and the
scratch path.
