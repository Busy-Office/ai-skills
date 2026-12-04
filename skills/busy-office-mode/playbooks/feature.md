### Feature

**The design is yours. Hand off the build, then check every claim it makes.**

1. **Worktree.** Open a worktree and a branch for the batch (`solo-flow`). Write down the gate and
   the budget before any work (`principle-stop-on-a-rule`).
2. **How.** Unsure how the part you will change works today → `busy-office:how` first.
3. **Design.** The batch adds behavior a user or another system can see → `functional-design`:
   the user answers its scope and open points in one ask, and the builder's tests cite its rule
   ids.
4. **Build.** Brief one builder with `deploy-agents`: the goal, the worktree, the user's decisions
   word for word, the targeted tests, and a report with every claim graded.
5. **Verify claims.** Re-run each Ran claim and open each Read citation, yourself or through a
   cheap agent, and check the real app (`principle-prove-it-works`). A claim that does not hold is
   a finding.
6. **Review.** On a code diff, run `busy-office:no-comments` first. Then a fresh reviewer reads the diff against the goal and the user's decisions
   (`busy-office:review`), with the Design lens when the batch has a functional design.
7. **Fix rounds.** Each round gets a new fixer, briefed with the open findings. Stop when a stop
   rule holds (`principle-stop-on-a-rule`).
8. **Final check.** You run the full suite yourself, alone, once per batch
   (`principle-guard-the-machine`). Red → one more fix round inside the budget, then this check
   again. Budget gone → stop and report what is still red.
9. **Explain.** Use the repository's own explain step if it has one. If not, write a short note:
   what changed, why, the graded evidence, what is still open, and every test removed or weakened,
   by name.
10. **Land** through `landing`: squash, rebase, ask one yes/no about that exact tip, then land it.

**Reply:** what changed, the graded evidence, and what is still open.
