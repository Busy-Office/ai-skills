### Milestone close

**A milestone is done only after a fresh check finds nothing provable to fix.**

Scope: everything the milestone touched, plus its callers. The rest of the repository gets one pass
for duplicates, dead code and open doors. A repository names its own access points, data sizes and
commands in a playbook that `extends` this one.

1. **Find and prove.** Fresh checkers who built none of it, one per row, at most three at once
   (`principle-fresh-reviewer`, `principle-guard-the-machine`). A finding counts only with its
   proof (`principle-prove-it-works`):

   | checker | finding | proof |
   |---|---|---|
   | waste | redundant | both copies shown |
   | | unneeded | no user, test or roadmap item needs it |
   | | comment | one outside `busy-office:no-comments`' keep list, shown |
   | | over-built | a smaller version shown passing the same tests (`principle-subtract-before-you-add`) |
   | | shortcut | every shortcut marker listed (a grep for the marker word; a project with none: grep for comments naming a ceiling or "upgrade when"); one with no upgrade trigger, or whose ceiling today's data size reaches, shown |
   | testability | untested | the code broken on purpose leaves the tests green |
   | security | open door | a working call that gets in, tried as `busy-office:review`'s security lens says |
   | efficiency | slow | measured at a stated data size, against a stated limit; the figure explained (`principle-explain-the-number`) |

2. **Fix.** Fix without asking when behavior is unchanged: dead code removed, duplicates merged,
   tests added, speed fixed with before and after figures. Ask first before removing a feature, an
   operation or part of a contract, or changing behavior or who has access.
3. **Verify.** A verifier who neither built nor fixed re-runs each proof and the targeted tests. It
   also runs the project's verify skill, if it has one (`principle-prove-it-works`).
4. **Adjust** what the verifier rejects, then start a new round from step 1.

**Stop** on a clean round: every checker finds nothing provable, and nothing found earlier is still
open. Otherwise stop under `principle-stop-on-a-rule`, with a budget of 3 rounds for the milestone
(not per batch). A round that fixes fewer findings than it finds counts as a plateau. Stopped short
of clean, the milestone stays open and the user gets the list.

At the end, offer `retro` for the milestone.

**Reply:** the findings with their proofs, what was fixed, what is asked, what is open, and every
way in an outside caller has.
