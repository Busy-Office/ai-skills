### Feature

**You own the design. Delegate the build; verify every claim.**

1. **Worktree.** Open a worktree and a branch for the batch (`solo-flow`). Write the gate and the
   budget (`principle-stop-on-a-rule`).
2. **How.** If how the affected part works is not already clear, `busy-office:how` first.
3. **Design.** New behavior a user or another system can observe → `functional-design` for this
   batch: one ask for its scope and open points; the builder's tests cite its rule ids.
4. **Build.** Brief one builder (`deploy-agents`): the goal, the worktree, the user's decisions
   verbatim, the targeted tests, a graded report.
5. **Verify claims.** Re-run its Ran claims and open its Read citations, yourself or with a cheap
   agent (`principle-prove-it-works`). A claim that does not reproduce is a finding. Run the
   project's verify skill on the real app, if it has one.
6. **Review.** A fresh review of the diff against the goal and the user's decisions
   (`busy-office:review`).
7. **Fix rounds.** A fresh fixer each round, briefed with the open findings, until a stop rule
   holds (`principle-stop-on-a-rule`).
8. **Final check.** The full suite, run alone, by you, once per batch
   (`principle-guard-the-machine`). Red → another fix round within the round budget, then the Final
   check again. Budget spent → stop and report what is still red.
9. **Explain.** The repository's own explain step, if it has one. Otherwise a short message: what
   changed, why, the evidence with its grades, what is open.
10. **Land** through `landing`: squash and rebase, one yes/no about that exact tip, then land.

**Reply:** what changed, the evidence with its grades, what is still open.
