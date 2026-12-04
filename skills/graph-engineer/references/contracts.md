# Contracts: what a node returns, what an edge carries

If you cannot state a node's input and output in one line each, you cannot
run it in parallel, verify it or replace it. Contracts are what turn a chain
into a graph.

## Nodes

One `agent()` call is one node, with three properties:

| property | rule | why |
|---|---|---|
| one job | the prompt asks for one thing, stated in a sentence | two jobs in one node is a hidden chain; neither can be tiered, verified or fanned out alone |
| explicit input | everything the node needs is in its prompt, or at a path the prompt names | a subagent shares no context; what you assume it knows, it does not |
| validated output | `opts.schema` is set | the next node reads a field, not a paragraph; the model retries on a mismatch, so a bad shape never reaches your code |

Without a schema, `agent()` returns plain text. That suits a final synthesis
read by a person, never a node read by another node.

### Schemas

```js
const FINDING = {
  type: 'object',
  additionalProperties: false,
  properties: {
    title:  { type: 'string' },
    file:   { type: 'string' },
    line:   { type: 'integer' },
    impact: { type: 'string', enum: ['high', 'medium', 'low'] },
  },
  required: ['title', 'file', 'impact'],
}
```

- The root is `type: 'object'` with `properties`; anything else throws.
- Every `required` key is in `properties`, or the schema cannot be satisfied
  and throws (lint **G12**).
- `additionalProperties: false`, so the model does not pad the object with
  fields nobody reads.
- Enums for anything code branches on; `'High'` versus `'high'` is a routing
  bug.
- Lists are arrays of objects (`{ type: 'array', items: FINDING }`) so a
  fan-in can `flatMap` without parsing.

### Null results

After a user skip or a terminal API error, `agent()` resolves to `null`
rather than throwing. Every consumer handles it: `.filter(Boolean)` on a
collection, `if (!r)` on a single call. Otherwise one flaky agent crashes the
run.

## Edges

An edge is "A produces this shape and B was built to read it", not "B after
A". Naming it by its data does two things:

- **It tests the edge.** Ask which value crosses. If nothing leaves A's return
  and enters B's prompt, there is no edge, only typed order. Cut it; A and B
  can run at once.
- **It makes ends swappable.** While the shape holds, a different finder or
  writer plugs in without other changes.

Write edges as rows: `from · to · what crosses`. "The context" or "everything
so far" in the last cell means a node still needs a contract.

## Plumbing is code

Most of what sits between two agents is not judgment: it is flatten, dedupe,
filter, group and count. That is plain JavaScript: free and deterministic.

```js
// flatten a fan-out's returns
const items = collected.flatMap((c) => c.items)

// dedupe on a stable key; a Map keeps the first of each
const unique = [...new Map(items.map((i) => [i.url, i])).values()]

// filter, and log what was dropped
const high = unique.filter((i) => i.impact === 'high')
log(`kept ${high.length} of ${unique.length} (dropped ${unique.length - high.length} non-high)`)

// group for a per-bucket fan-out
const byFile = unique.reduce((g, i) => ((g[i.file] ??= []).push(i), g), {})
```

**Agent as plumbing (G7).** An `agent()` whose prompt starts with *combine*,
*merge*, *flatten*, *dedupe*, *aggregate*, *collect* or *gather* is paying
tokens to arrange data. Ask what it decides; if nothing, replace it with the
lines above. Keep an agent at a merge only when the merge is a judgment
(rank by impact, decide which of two claims contradicts the source), and give
it an already flattened and deduped list.

## Labels, phases and logs

- `opts.label` such as `research:${source.key}` or `verify:${f.file}`, so a
  stalled agent is identifiable in the progress tree.
- `opts.phase` inside any `pipeline()` or `parallel()` callback. A bare
  `phase()` sets global display state; stage callbacks interleave and the
  labels race (**G11**).
- `log()` one line per stage boundary with the count that crossed. Log
  everything you drop, cap or skip, with its number (**G14**); silence reads
  as "covered everything".
