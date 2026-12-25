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
idea. Write the bar to a file before the attempts run; judges wrote none of the
attempts; "none clears the bar" is an allowed, recorded verdict. Two or three
attempts, each in its own context with its diff and evidence, is usual. It
costs that many times one attempt, so keep it for picks where a wrong choice
costs more: a schema, a public interface, a migration, anything later commits
build on.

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

## Before fanning out

- **Run the instrument before the reviewer.** If a script can fail the work (a
  word count, a missing section, a figure that disagrees with its source), run
  it and fix what it finds before paying for an agent.
- Fan out over **independent** parts (files, review axes, candidate
  approaches), never over the steps of one chain.
- Every agent gets the goal, the output shape and a budget. Without an output
  shape it returns prose the caller must re-read.
- Fan out when reading dominates, not when deciding does. One context, one
  pass, is right more often than it looks.

## A verifier as a commit gate

When the work lands as commits, the verifier is a gate in front of each one.
The acceptance test is written into the item before the build; a context that
did not write the change runs it and reports pass or fail with the real output.
Only a pass reaches the commit.

**The gate blocks the commit, never the loop.** A red gate sends the item back
to the queue with the failure text, and the next round takes other work. A run
that waits on a check has become a queue of one, and a gate people wait on gets
switched off.

**Two tiers**, because a suite worth having is too slow to run on every commit:

| tier | runs | budget | blocks |
|---|---|---|---|
| **commit gate** | tests naming the changed modules, plus the touched workspace's own suite and lint; if it has none, the tests nearest the change. The root suite is the coordinator's, once per batch | a few minutes | the commit |
| **deep tier** | end-to-end, cross-workspace, build | none, since nothing waits on it; it must pass before the next release | a release |

1. **Select, do not schedule.** Run what the change touches and report it as a
   fraction ("14 of 518"). A change that maps to no test is a coverage gap,
   not a reason to run everything.
2. **On a budget breach, degrade, do not hang.** Run the cheaper tier, record
   what was skipped, and push it to the next deep-tier batch.
3. **Pin the one-way doors.** Checks guarding money, deletion, migrations or
   auth always run.
4. **Mirror the CI that exists.** Adopt its fast/slow split instead of a rival
   definition of green; when two definitions disagree, people believe neither.

A verifier that cannot run the check command is reviewing, not verifying: give
it the command, or report that none exists.

**The ledger, only when the gate is the bottleneck.** One row per gate run:
duration, blocked time, tests selected of total, result, and whether the
failure led to a fix. Without it the tiering is judgment; add it when people
skip the gate or blocked time keeps rising.

## Effort

Verify and judge stages carry the judgment the graph exists for, so they are
where to spend up: `effort: 'high'` on a refuter costs less than a wrong
finding. A verifier doing a bounded, mechanical check ("does this file import
X?") runs a tier down at `effort: 'low'`. See `cost-model.md`.
