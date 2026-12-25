---
name: principles-verify
description: "Pack of 6 shared rules for claiming, judging, testing, fixing and measuring: prove-it-works, fresh-reviewer, test-behavior-not-implementation, fix-root-causes, attack-the-premise, explain-the-number. Named by other skills as principles-verify#<rule>."
disable-model-invocation: true
---

# Verify principles

Load when you are about to claim, judge, test, fix or measure something: proving a change works,
choosing who reviews it, writing a test, fixing a bug or trusting a number. Each rule is one short
file in `references/`; read only the one whose **Apply when** fires, and name it as
`principles-verify#<rule>` in the reply where it changed a decision.

| rule | apply when |
|---|---|
| [prove-it-works](references/prove-it-works.md) | Apply before saying done, passing on what a subagent reported, or recommending on a fact: grade each claim Ran, Read or Inferred, and re-run or reopen it before citing it. Not for plain answers. |
| [fresh-reviewer](references/fresh-reviewer.md) | Apply when work is about to be reviewed, verified or judged: the judge is not the builder. Use another model or a fresh context, handed the work and the goal, not the builder's verdict. Not for running the review itself (use review). |
| [test-behavior-not-implementation](references/test-behavior-not-implementation.md) | Apply when writing, changing or keeping a test or check: assert what the code's users can observe, take expected values from the specification, and watch the test fail when that behavior breaks. Not for choosing what to build. |
| [fix-root-causes](references/fix-root-causes.md) | Apply when fixing a bug, a failing check or a wrong number ("fix this error", "it crashes when…"): trace the symptom to where things first went wrong and fix it there, once, where every caller passes. Not for a second fix that failed the same way (principles-verify#attack-the-premise). |
| [attack-the-premise](references/attack-the-premise.md) | Apply when a second fix fails the same check, a finding keeps coming back, or patching goes in circles ("still broken", "one more edge case"): name the belief every fix assumed and test it before another fix. Not for when to stop a round loop (decision#stop-on-a-rule). |
| [explain-the-number](references/explain-the-number.md) | Apply before trusting, reporting or acting on a measured number ("30% faster", a timing, cost, token count, eval score or test count): name what limits it, check the work ran, repeat it at real size, rule out that it measures something else. Not for proving a change works (principles-verify#prove-it-works). |

A rule two skills need lives once, here; a skill names it and keeps only what is particular to it.
