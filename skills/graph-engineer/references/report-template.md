# The graph review

Diagram first, then tables, then the script. Prose outside tables, diagrams
and code stays under **450 words** for the whole review. A reader who stops
after the first screen already has the shape, the agent count, the critical
path and the first change.

```markdown
# Graph review — <name of the agent or workflow>

<at most 60 words: what it does, the shape in one clause, agents and critical
path, the first thing to change.>

```mermaid
flowchart LR
  n1["n1 · <job><br/><model/effort if overridden>"] --> n3
  n2["n2 · <job>"] --> n3
  n3["n3 · <job> · barrier"] --> n4
  n4["n4 · <job>"]
```

## Nodes

| id | job (one line) | in | out (schema) | model · effort | verifier |
|---|---|---|---|---|---|
| n1 | | | | inherit | — |

## Edges

| from → to | what crosses | code or agent |
|---|---|---|
| n1 → n3 | | code |

## Barriers

| at | earned by (the cross-item need) | or: rewrite as |
|---|---|---|
| n3 | | |

## Cost (estimate)

| number | value | formula |
|---|---|---|
| agents | | Σ(width per site) + rounds × per-round |
| critical path | | pipeline: slowest item chain · barrier: Σ stage-slowest · waves = ceil(width / cap) |
| cap this run | 3, or min(16, CPUs − 2) = <n> when the user opted into that scale | |
| hard limits | ≤ 4096 items per `parallel()`/`pipeline()` call · ≤ 1000 agents per run | which one this graph comes closest to |
| tokens | ~<n>k | agents × (prompt + return) |

<One sentence: which stage dominates, and the change that moves it.>

## Lint

| id | line | what | closed by |
|---|---|---|---|
| G5 | 41 | | fixed · false positive: <reason> |

## Script

```js
export const meta = { … }
…
```

## Do next

1. <the change that moves the dominant number, or why there is none>
2.
3.

---
<one-line footer:> reviewed <date> · read <n> files · lint <n> rows, <n> closed · target repo untouched · run not launched
```

## Filling it in

- **One set of node ids everywhere.** The diagram and the node, edge and
  barrier tables all use `n1…nK`, so a reader goes from a box to its row
  without searching.
- **"What crosses" is a variable.** `curated.items` qualifies; "the findings"
  does not. If nothing named crosses, the edge is cut and the row says so.
- **Every barrier has an earned-by or a rewrite**, never both empty. "The
  synthesis needs all of it" earns a barrier only if its prompt compares
  items; name the line.
- **Every figure says estimate and gives its formula**, and the cap is the
  number this run gets.
- **Every lint row is closed**: fixed in the script shown, or a false positive
  with its reason. An open row means the review is unfinished.
- **The script shown is the script that was linted**, not an earlier draft.
- **Omit empty sections.** No cycle, no cycle row. With no verifier the column
  reads `—`, and do-next says whether that is a gap.
- **The footer is the receipt**: the review cost the project nothing and
  launched nothing.

## Example: a three-source research diamond

```markdown
# Graph review — release-digest

Three sources read at once, a code dedupe on url, one rank node that compares
items (earned), one synthesis. 5 agents, critical path ≈ 3 agent-times at the
default cap of 3. First change: schemas on the source nodes, which return
prose.

```mermaid
flowchart LR
  n1["n1 · read releases"] --> n4
  n2["n2 · read blog"] --> n4
  n3["n3 · read forum"] --> n4
  n4["n4 · rank by impact · barrier"] --> n5
  n5["n5 · write digest"]
```

## Nodes
| id | job | in | out | model · effort | verifier |
|---|---|---|---|---|---|
| n1–n3 | list items since a date from one source | source url, `args.since` | `ITEMS {items:[{title,url,impact}]}` | inherit | — |
| n4 | rank by impact | `unique` (flattened and deduped on url in code) | `ITEMS` | inherit · high | — |
| n5 | write the digest | `curated.items` | text | inherit | — |

## Edges
| from → to | what crosses | code or agent |
|---|---|---|
| n1,n2,n3 → n4 | `unique = Map-dedupe on url of collected.flatMap(c => c.items)` | code |
| n4 → n5 | `curated.items` | code |

## Barriers
| at | earned by | or: rewrite as |
|---|---|---|
| n4 | ranking compares items against each other (the dedupe is code, not a reason) | — |

## Cost (estimate)
| number | value | formula |
|---|---|---|
| agents | 5 | 3 + 1 + 1 |
| critical path | ~3 agent-times | ceil(3/3)=1 wave + n4 + n5 |
| cap this run | 3 | the default (`principle-guard-the-machine`) |
| tokens | ~12k | 5 × (2k + 0.4k) |
No stage dominates; the graph is as short as its chain allows.

## Lint
| id | line | what | closed by |
|---|---|---|---|
| G5 | 14 | `collected.flatMap` without filter | fixed |
| G13 | — | no return | fixed: `return { digest, curated }` |

## Script
```js
export const meta = { name: 'release-digest', description: 'Digest three sources', phases: [{ title: 'Read' }, { title: 'Curate' }, { title: 'Write' }] }
const ITEMS = { type: 'object', additionalProperties: false, properties: { items: { type: 'array', items: { type: 'object', additionalProperties: false, properties: { title: { type: 'string' }, url: { type: 'string' }, impact: { type: 'string', enum: ['high', 'medium', 'low'] } }, required: ['title', 'url', 'impact'] } } }, required: ['items'] }
const SOURCES = [{ key: 'releases', url: args.releases }, { key: 'blog', url: args.blog }, { key: 'forum', url: args.forum }]
phase('Read')
const waves = (xs, n = 3) => Array.from({ length: Math.ceil(xs.length / n) }, (_, k) => xs.slice(k * n, k * n + n))
const collected = []
for (const wave of waves(SOURCES))
  collected.push(...(await parallel(wave.map((s) => () => agent(`List items since ${args.since} from ${s.url}.`, { label: `read:${s.key}`, phase: 'Read', schema: ITEMS })))).filter(Boolean))
const flat = collected.flatMap((c) => c.items)
const unique = [...new Map(flat.map((i) => [i.url, i])).values()]
log(`read ${flat.length} items from ${collected.length} of ${SOURCES.length} sources; ${unique.length} unique by url`)
phase('Curate')
const curated = await agent(`Rank these by impact, highest first; keep every item:\n${JSON.stringify(unique)}`, { phase: 'Curate', effort: 'high', schema: ITEMS })
phase('Write')
const digest = await agent(`Write a short digest of these, highest impact first:\n${JSON.stringify(curated?.items ?? [])}`, { phase: 'Write' })
return { digest, curated }
```

## Do next
1. If a source is often empty, keep logging it (`collected.length` does) and drop the barrier only if n4 stops ranking.

---
reviewed <date> · read 1 file · lint 2 rows, 2 closed · target repo untouched · run not launched
```
