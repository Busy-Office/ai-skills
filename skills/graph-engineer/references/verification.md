# Verification: a node on the edge that tries to kill the finding

More agents do not buy confidence; structure does. A verifier sits on an edge,
and only what survives it moves downstream. Every pattern below is `agent()`,
`parallel()` and a line of code that counts votes.

## The rule

**The node that produced a finding cannot verify it.** A context explains its
own work instead of refuting it. A verifier is a separate `agent()` with a
different prompt whose only job is to make the finding fail. "Now double-check
your answer" at the end of a finder's prompt is a self-check and counts as no
verifier.

## Patterns

### Adversarial: N refuters, majority survives

```js
const VERDICT = { type: 'object', additionalProperties: false,
  properties: { refuted: { type: 'boolean' }, reason: { type: 'string' } },
  required: ['refuted', 'reason'] }

const votes = await parallel(Array.from({ length: 3 }, (_, i) => () =>
  agent(`Try to refute this finding. If you cannot reproduce or evidence it, refuted=true. Default to refuted when uncertain.\n\n${claim}`,
        { label: `refute:${i}`, phase: 'Verify', schema: VERDICT })))
const survives = votes.filter(Boolean).filter((v) => !v.refuted).length >= 2
```

Use it for a claim that is true or false: a bug, a missing check, a fact. Ask
the verifier to kill the claim, and default to refuted when unsure. A verifier
asked "is this real?" tends to agree; the default puts an unsure vote on the
cheaper side.

### Perspective-diverse: one lens per verifier

```js
const LENSES = ['correctness', 'security', 'does it reproduce']
const views = await parallel(LENSES.map((lens) => () =>
  agent(`Judge this finding through the ${lens} lens only. Real?\n\n${claim}`,
        { label: `verify:${lens}`, phase: 'Verify', schema: VERDICT })))
const real = views.filter(Boolean).filter((v) => !v.refuted).length >= 2
```

Use it when a finding can be wrong in several ways. Three identical refuters
share one blind spot; three lenses do not. Code review is the usual case:
"compiles", "safe" and "happens at runtime" are separate questions.

### Judge panel: N attempts, separate judges, build from the winner

```js
const ANGLES = ['MVP-first', 'risk-first', 'user-first']
const attempts = (await parallel(ANGLES.map((a) => () =>
  agent(`Design the approach, ${a}.\n\n${brief}`, { label: `attempt:${a}`, schema: DESIGN })))).filter(Boolean)
const scores = (await parallel(attempts.map((d, i) => () =>
  agent(`Score 0–10 against the bar:\n${BAR}\n\nDesign:\n${JSON.stringify(d)}`,
        { label: `judge:${i}`, schema: SCORE })))).filter(Boolean)
const winner = attempts[scores.map((s) => s.score).indexOf(Math.max(...scores.map((s) => s.score)))]
const final = await agent(`Start from the winner; graft the best of the others.\n\nWinner:\n${JSON.stringify(winner)}\n\nOthers:\n${JSON.stringify(attempts)}`)
```

Use it when the solution space is wide and a single attempt locks in its first
idea. Write the bar before the attempts run; judges wrote none of the
attempts; "none clears the bar" is an allowed verdict.

### Completeness critic: what is missing

One agent at the end asks what the run did not cover: a source unread, a
place not searched, a claim with no verifier. Its answer is the next round's
work list, not a section of the report.

## Choosing and costing

| pattern | when | agents per finding | keep if |
|---|---|---|---|
| adversarial | true-or-false claim | N, usually 3 | a majority not refuted |
| perspective-diverse | several distinct ways to be wrong | one per lens, usually 3 | a majority pass |
| judge panel | wide space, a wrong pick is expensive | N attempts + N judges + 1 | top score clears the bar |
| completeness critic | the sweep may have gaps | 1 per run | feeds the next round |

Scale N to the ask: "find any bugs" gets a single vote; "audit this
thoroughly" gets three to five votes and a synthesis. Eighty findings checked
three times is 240 agents; spend that only when the findings matter.

## Effort

Verify and judge stages carry the judgment the graph exists for, so they are
where to spend up: `effort: 'high'` on a refuter costs less than a wrong
finding. A verifier doing a bounded, mechanical check ("does this file import
X?") runs a tier down at `effort: 'low'`. See `cost-model.md`.
