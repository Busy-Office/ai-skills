---
name: principle-attack-the-premise
description: "Apply when a second fix fails the same check, a finding keeps coming back, or patching goes in circles (\"still broken\", \"one more edge case\"): name the belief every fix assumed and test it before another fix. Not for when to stop a round loop (principle-stop-on-a-rule)."
disable-model-invocation: true
---

# Attack the premise

**Apply when** two fixes that rest on the same belief have failed the same check, or one finding
reopens round after round.

**The rule.**

- **Name the premise:** the sentence every failed fix took for granted.
- **Test the premise, not a fix.** Make an observation that would come out differently if the
  premise were false (Ran). Study where the failures fall, not only how many.
- **Go where the evidence points.** Premise false: look for what the failures share that the
  premise did not predict. Premise true: ask the next why
  (`principle-fix-root-causes`).
- **Redesign when the premise falls.** Remove the condition that causes the failure. Do not add a
  mechanism that cleans up after it.

**Why.** Each failed fix is evidence against the belief behind it. A third fix on the same belief
spends effort where the evidence says the cause is not.

**The sign you skipped it.** A third round of fixes to one design; "one more edge case" for a
finding that keeps returning; a cleanup job added to undo what the design keeps doing.
