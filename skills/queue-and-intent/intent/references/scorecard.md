# Scorecard: can this intent steer anything?

Six dimensions, 0 to 5. Each gets a one-line reason citing a file, a statement or a number from
the collector. The score summarizes the findings; it never replaces them.

| dimension | asks | evidence |
|---|---|---|
| **clarity** | is the change an outcome for a named person? | `outcomeStatements` vs `outputOnlyStatements`, `audienceStatements`, hedge list |
| **falsifiability** | could it be shown wrong? | `measurableStatements`, a stated horizon, a written falsifier |
| **focus** | is there one thing now? | number of objectives; whether one is marked current; how many are in progress at once |
| **boundaries** | is anything deliberately excluded? | `hasNonGoals`, and whether any non-goal is tempting rather than absurd |
| **canonicity** | is there one copy, and does the actor load it? | `sources` count, `inRules`, `referencedBy` |
| **traceability** | does the work trace back to it? | `traceability.share`, and the untraced items by name |

## Anchors

| score | meaning |
|---|---|
| **5** | holds throughout, with evidence |
| **4** | holds, with one named exception |
| **3** | half the statements hold; the rest are output-only, unmeasured or duplicated |
| **2** | present in name only: a heading with prose that settles nothing |
| **1** | contradicted: two sources disagree, or the stated focus is not what the work does |
| **0** | absent: no audience, no measure, no non-goals, no canonical file, or nothing traces |

## Verdict

| mean | verdict | means |
|---|---|---|
| 4.0 or more | **steering** | rank against it; nothing to fix |
| 3.0 to 3.9 | **usable** | it settles most arguments; sharpen the weakest dimension |
| 2.0 to 2.9 | **decorative** | it reads well and settles nothing; the draft is the deliverable |
| under 2.0 | **absent** | no stated why; today's "priority" order is ranked by mood |

Caps:
- Canonicity 0 (no file, or nothing points at it) caps the verdict at **decorative**, however well
  written. An intent no actor loads steers nothing.
- `traceability.share` under 0.4 caps it at **usable**. The queue is filled from somewhere else,
  and that somewhere is the real intent.

## The untraced list is the finding

Items that share no distinctive term with the intent are this skill's most honest output. Each is
one of three things; say which:

- off-purpose: it goes to `queue-and-intent#queue` to be dropped or deferred;
- the intent is out of date and the item is right: the intent needs a sentence that covers it;
- the wording differs but the purpose matches: say so and let it go.

Word overlap is a prompt, not a verdict. Never delete an item on it.
