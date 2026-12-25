---
name: principle-fresh-reviewer
description: "Apply when work is about to be reviewed, verified or judged: the judge is not the builder. Use another model or a fresh context, handed the work and the goal, not the builder's verdict. Not for running the review itself (use review)."
disable-model-invocation: true
---

# Fresh reviewer

**Apply when** a change, plan, report or claim is about to be judged: a review round, a verifier
step, a last check before the user sees it.

**The rule.**

- **The judge did not build it.** Another model when available, otherwise a new context. Never
  the builder grading itself, never a judge briefed from the builder's reasoning.
- **Hand over the work, not an opinion of it:** the diff or artifact, the goal, the user's
  decisions word for word, and the principles it is judged against. A judge told what to expect
  tends to find it.
- **The judge reports; it does not fix.** A fresh fixer fixes in the next round, and the fix is
  judged again.
- **Wide or risky change:** two judges on different models. Each catches real bugs the other
  misses. Merge their findings; never average them.
- **Before a consequential design or domain question reaches the user:** the blind panel of
  `principle-decide-at-the-right-level`.

**Why.** The builder remembers every reason the work should be right. A fresh reader sees only the
page, which is all the next reader gets.

**The sign you skipped it.** "I reviewed my own changes and they look good"; a judge briefed with
the builder's summary; one agent fixing and approving in the same turn.
