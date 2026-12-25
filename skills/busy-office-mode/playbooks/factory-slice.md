### Factory slice

**One builder, one slice, no one to ask. Build inside the brief, prove it, hand back artifacts.**

A coordinator hands this run a slice of larger work. It runs non-interactively: a question it
cannot settle from the brief, the repository or `decision` is a `BLOCKED` result, not a pause.

1. **Read the brief.** It has all six fields of `orchestrate#agents`: Goal, Where, Do not touch,
   Decisions (verbatim), Test, Report. A field missing or vague → return `BLOCKED` naming the field;
   never fill it with a guess.
2. **Isolate.** Work only in the worktree and branch the brief names, with your own database name,
   port and temp folder (`containers`' per-worker twin, `principles-design#separate-before-serializing`).
   Touch nothing in Do not touch.
3. **Gate and budget.** Write the gate (the brief's Test commands) and the budget before any work
   (`decision#stop-on-a-rule`).
4. **Build** through the work playbook the slice needs (`feature`, `bug-fix`, `refactor`, …),
   inside the brief. Run only the open, targeted checks the brief names; the coordinator runs the
   full suite (`principles-control#guard-the-machine`).
5. **Keep sealed tests sealed.** Holdout or sealed tests are never opened, quoted or guessed at
   (`review`'s Boundaries); the judge the project names runs them later.
6. **Review across families.** A fresh reviewer on a family other than yours judges the diff
   against the Goal and Decisions (`busy-office:review`). Record your own model family as the
   writer. Only your family at hand → the handoff says so and the slice cannot pass alone.
7. **Stop on a rule.** Done, plateau, budget, scope growth or a check that cannot run
   (`decision#stop-on-a-rule`). Scope growth → `BLOCKED` with what the slice would need.
8. **Hand off artifacts, not prose.** Commit on the slice branch; never merge, land or push. The
   handoff carries the commit SHA, the diff stat, each gate command with its exit code and output
   tail, the reviewer's verdict and model pinned to that SHA, and every claim graded Ran, Read or
   Inferred (`principles-verify#prove-it-works`). The coordinator re-runs the gate from these
   artifacts before trusting the slice.

**After the slice: the coordinator.** Once the slice lands, or stops on a rule, the coordinator runs
`retro` on it. A clean first-pass slice ends at its pre-screen in one line; otherwise `retro` appends
each finding tied to a moment as a candidate to `.agents/local/feedback.jsonl` and runs any due
28-day rechecks (`retro#feedback-ledger`).

**Reply:** `PASS`, `ISSUES` or `BLOCKED`; the commit SHA; the gate results (Ran); the review
verdict, its model and the writer's family; what is still open; and what the coordinator must
re-run.
