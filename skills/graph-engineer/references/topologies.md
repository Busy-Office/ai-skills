# Topologies: six shapes and when each is earned

The shape decides most of the wall-clock and much of the cost. Choose it with
two questions: what is independent, and which stage truly needs everything
before it?

## The shapes

| shape | use when | cost | code |
|---|---|---|---|
| chain | each step really reads the previous step's output | slowest; one context holds all; one stall halts all | sequential `await agent()` |
| parallel fan-out | N independent jobs, and the next stage needs all N together | every job waits for the slowest | `await parallel(items.map((i) => () => agent(...)))` |
| pipeline (**default**) | N independent items through the same stages, no cross-item need | wall-clock is the slowest single item's chain | `await pipeline(items, stageA, stageB, ...)` |
| diamond | spread out, then one merged answer | one barrier, at the merge, where it is earned | fan-out or pipeline → plain-JS reduce → one synthesis `agent()` |
| conditional route | the path depends on what a node found | one classification call | `agent()` with an enum schema → `if` or `switch` in code |
| cycle | the job's size is unknown until you are inside it | runaway spend if it never converges | `while` with a dry counter and a `seen` Set (`cycles.md`) |

Shapes compose: a diamond whose merge routes into one of two pipelines is
three shapes in one graph. Draw it and name each barrier.

## Waves of 3

Keep at most 3 agents in flight (`principle-guard-the-machine`) unless the
user opted into more. Run any wider fan-out in waves: chunk the items, then one
`parallel()` or `pipeline()` per chunk. The lint flags a wider fan-out with no
visible chunking (**G16**). Nested fan-outs multiply: 3 findings each checked
by 3 lenses at once is 9 in flight. Run the inner fan-out one item at a time,
or flatten first into one set of waves.

```js
const waves = (xs, n = 3) => Array.from({ length: Math.ceil(xs.length / n) }, (_, k) => xs.slice(k * n, k * n + n))
const out = []
for (const wave of waves(items))
  out.push(...(await pipeline(wave, stageA, stageB)).filter(Boolean))
```

A fan-out of width W takes `ceil(W / 3)` waves of the slowest agent; the cost
block multiplies by that (`cost-model.md`).

## The barrier test

A barrier is any point where the script waits for a whole set before the next
stage sees any of it: `parallel()` between stages, or `await` on a collection
before a `map`. It is right in exactly three cases:

| cross-item need | example |
|---|---|
| dedupe or merge across the full set before costly work | eight finders return overlapping bugs; verify each bug once |
| early exit on the total | zero findings → skip verification and synthesis |
| the next prompt compares items | "rank these by impact", "which of these contradict" |

Three reasons that are not reasons:

- *"I need to map or filter first."* Do it inside a stage:
  `pipeline(items, stageA, (r) => transform(r), stageB)`.
- *"The stages are separate."* That is what `pipeline()` models. Separate is
  not synchronized.
- *"It reads cleaner."* If the slowest of five finders takes three times the
  fastest, four of them sit idle for two-thirds of the stage.

**Barrier smell (G6).** This middle line needs no barrier:

```js
const a = await parallel(...)
const b = a.filter(Boolean).map(transform)   // per item, no cross-item read
const c = await parallel(b.map((x) => () => agent(...)))
```

Rewrite as a pipeline, in waves:

```js
const c = []
for (const wave of waves(items))
  c.push(...(await pipeline(wave,
    (i) => agent(findPrompt(i), { phase: 'Find', schema: FOUND }),
    (r) => (r ? transform(r) : null),
    (t) => (t ? agent(nextPrompt(t), { phase: 'Next', schema: NEXT }) : null))).filter(Boolean))
```

Within a wave, item three can reach the last stage while item one is still in
the first.

## Routing

The agent judges; the code branches.

```js
const { severity } = await agent(`Classify this diff's risk:\n${diff}`, {
  schema: { type: 'object', additionalProperties: false,
            properties: { severity: { type: 'string', enum: ['low', 'high'] } },
            required: ['severity'] },
})
const review = []
if (severity === 'high')
  for (const wave of waves(files))
    review.push(...await pipeline(wave, (f) => agent(`Audit ${f}`, { schema: FINDINGS })))
else review.push(await agent(`Quick review:\n${diff}`, { schema: FINDINGS }))
```

The same classification always takes the same branch. Skipping a step would
have to be written into the graph.

## Scout first, then orchestrate

Find the work list in the main context before the workflow starts: list the
routes, grep the call sites, read the diff's file list. Then pass the list in.
A workflow that opens with an agent asked to "figure out what to do" puts
scouting on the most expensive seat and makes every later width unknown.

## Mechanics

- A stage callback receives `(prevResult, originalItem, index)`; use the last
  two to label later stages.
- A stage that throws turns that item into `null` and skips its remaining
  stages; the others continue. `parallel()` behaves the same and never
  rejects. Filter with `.filter(Boolean)`.
- At most 4096 items per call. Concurrency is 3 by default, up to
  `min(16, CPUs − 2)` per workflow when the user opted into that scale; the
  rest queue (`cost-model.md`).
