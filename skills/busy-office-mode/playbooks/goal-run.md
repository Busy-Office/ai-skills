### Goal run

**The user set the goal. Drive it to done without asking at every step.**

1. Write the goal file: the goal in the user's words, the milestones each with an exit check, the
   budget (`decision#stop-on-a-rule`), and the reserved kinds that still go to the user
   (`decision#decide-at-the-right-level`).
2. For each milestone, choose its playbook (usually `feature`) and run it. Brief every agent
   through `orchestrate#agents` (`principles-control#guard-the-machine`).
3. Settle questions under `decision#decide-at-the-right-level`, asking a second opinion at decision
   points when one is installed (`decision#second-opinion`). Log each decision made for the user in the goal file: what, why, and the
   evidence grade.
4. A milestone closes when its exit check has run (Ran) and `milestone-close` comes back clean.
   Update the goal file before starting the next one.
5. Nobody answers mid-run: what the user must still answer waits in one list
   (`decision#decide-at-the-right-level`). Hand independent subtasks to agents and keep working
   while they run (`orchestrate#agents`).
6. Stop on a rule (`decision#stop-on-a-rule`). The context is nearly full → `pause-safely`.
   Otherwise end only when the goal's completion condition is met or you are blocked: before
   ending, check the last paragraph of your report against what was asked; a plan, a question or a
   promise there is work to do now.
7. At the end, offer `retro` for the run.

**Reply:** the outcome first (`principles-output#names-first`); a failing test is reported as failing, with
its output (`principles-verify#prove-it-works`). Then the milestones done with their evidence, the
decisions made for the user, the single list of what waits on the user, and what comes next.
