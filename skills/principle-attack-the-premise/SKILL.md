---
name: principle-attack-the-premise
description: "Apply when two or more fixes that share one premise have failed the same check: write the premise down and test it directly before writing another fix that assumes it."
---

# Attack the premise

**Apply when** a second fix built on the same belief has failed the same check, or a round of
patching keeps reopening the same finding.

**The rule.**

- **Write the premise down:** the one sentence every failed fix assumed.
- **Test it before the next fix.** Find an observation that would come out differently if the
  premise were false, and make it (Ran). Look at where the failures fall, not only how many.
- **Follow the evidence.** Premise false → the cause is elsewhere; look for what the failures share
  that the premise did not predict. Premise true → ask the next why (`principle-fix-root-causes`).
- **Redesign rather than patch** when the premise falls: remove the condition, do not add a
  mechanism that cleans up after it.

**Why.** Each failed fix is evidence against the belief it assumed. A third fix on that belief
spends effort where the evidence already says the cause is not.

**The sign you skipped it.** Round three of fixes to one design; "one more edge case" on a finding
that keeps coming back; a clean-up job added to undo what the design keeps doing.
