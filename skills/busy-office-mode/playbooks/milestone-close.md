### Milestone close

**A milestone is done only when a fresh check finds nothing it can prove needs fixing.**

Scope: everything the milestone touched, plus its callers. The rest of the repository gets one pass
for duplicates, dead code and open doors. A repository names its own entry points, data sizes and
commands in a playbook that `extends` this one.

1. **Find and prove.** Fresh checkers who built none of it, one per row, within the agent cap of
   `principle-guard-the-machine` (`principle-fresh-reviewer`). A finding counts only with its
   proof (`principle-prove-it-works`):

   | checker | finding | proof |
   |---|---|---|
   | waste | redundant, unneeded, over-built, comment | as the Over-building and Comments lenses of `busy-office:review` say |
   | testability | untested | breaking the code on purpose leaves the tests green |
   | design | off-design | as the Design lens of `busy-office:review` says |
   | security | open door | a working call that gets in, as the Security lens of `busy-office:review` says |
   | efficiency | slow | measured at a stated data size against a stated limit, the figure explained (`principle-explain-the-number`) |

2. **Fix.** Fix without asking when behavior stays the same: dead code removed, duplicates merged,
   tests added, leftover comments stripped (`no-comments`), speed fixed with before and after
   figures. Ask first before removing a feature, an operation or part of a contract, or before
   changing behavior or who has access.
3. **Verify.** A verifier who neither built nor fixed re-runs each proof and the targeted tests,
   and checks the real app (`principle-prove-it-works`).
4. **Adjust** whatever the verifier rejects, then start a new round at step 1.

**Stop** on a clean round: no checker finds anything provable, and nothing found earlier is still
open. Otherwise stop under `principle-stop-on-a-rule`; its round budget counts for the whole
milestone, not per batch. Local override of its plateau rule: a round that fixes fewer findings than
it finds counts as a plateau. Stopped short of clean, the milestone stays open and the user gets the
list.

At the end, offer `retro` for the milestone.

**Reply:** the findings with their proofs, what was fixed, what is asked, what is open, and every
way in that an outside caller has.
