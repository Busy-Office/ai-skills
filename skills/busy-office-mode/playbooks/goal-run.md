### Goal run

**The user set the goal. Drive it to done without asking at every step.**

1. Write the goal file: the goal in the user's words, the milestones each with an exit check, the
   budget (`principle-stop-on-a-rule`), and the reserved kinds that still go to the user
   (`principle-decide-at-the-right-level`).
2. For each milestone, pick its playbook (usually `feature`) and run it. Brief every agent with
   `deploy-agents` (`principle-guard-the-machine`).
3. Settle questions under `principle-decide-at-the-right-level`, with `jev` at decision points if it
   is installed. Log each decision taken on the user's behalf in the goal file: what, why, the
   evidence grade.
4. Close each milestone on its exit check, run (Ran), and on a clean `milestone-close`. Update the
   goal file before you start the next.
5. Batch the user's approvals: one short list of yes/no questions, not one ask per item.
6. Stop on a rule (`principle-stop-on-a-rule`). The context is nearly full → `pause-safely`.
7. At the end, offer `retro` for the run.

**Reply:** the milestones done with their evidence, the decisions taken on the user's behalf, the
one list of what waits on the user, and what is next.
