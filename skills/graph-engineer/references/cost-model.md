# Cost model: what the shape will spend, before it runs

Three numbers, each with its formula and labeled *estimate*, so the reader can
decide whether the graph is worth launching and the next review can check
whether the estimate held.

## What a node inherits

Every `agent()` runs on the session's model and effort unless the call
overrides it, so an untouched fan-out of forty bills forty times the session
tier.

| option | values | default |
|---|---|---|
| `model` | a model id | inherit; override only when sure another tier fits |
| `effort` | `'low'`, `'medium'`, `'high'`, `'xhigh'`, `'max'` | inherit |

Check the session's model before a large run; if it is not what you assumed,
the estimate is off by a whole tier.

## Tier by judgment, not by position

| the node | model | effort | why |
|---|---|---|---|
| extracts a field, classifies into an enum, checks one file against one rule | a tier down | `'low'` | bounded and repetitive; the schema enforces the discipline |
| finds (open search over a scoped unit) | inherit | inherit | the fan-out holds the volume, so a tier down saves most here, but only if the finder stays reliable: test it on three items before tiering forty |
| refutes, judges, adjudicates | inherit | `'high'` | the judgment the graph exists for |
| merges or writes the answer | inherit | inherit or `'high'` | one node that sees everything and is read by a person |

Overriding the model on every node (**G15**) is not tiering: it moves the
whole graph to another tier.

## Caps

| cap | value | effect on the estimate |
|---|---|---|
| concurrency | 3 by default (`principle-guard-the-machine`); `min(16, CPUs − 2)`, not the core count, only when the user opted into that scale | width W runs in `ceil(W / cap)` waves |
| items per `parallel()` or `pipeline()` call | 4096; a hard error above | chunk larger lists |
| agents per run | 1000 | expected rounds × agents per round must fit, with the synthesis left over |
| `budget.total` | the user's "+N" directive, when set | a hard ceiling; `agent()` throws past it, so reserve the synthesis's share |

With the opt-in, an 8-CPU machine gets 6, a 16-CPU machine 14, a 64-CPU host
16. Write the number this run will actually get.

## Formulas

**Agents**

```
agents = Σ over agent() sites of (fan-out width at that site)
       + for a cycle: expected rounds × agents per round
```

Width is the length of the array mapped at that site (`SOURCES` 9, `files` 18,
`fresh × lenses`). When a width depends on an earlier stage, use that stage's
expected count and say so.

**Critical path**

```
pipeline:  slowest single item's chain = Σ over stages of that item's stage time
barrier:   Σ over stages of the slowest node in that stage
fan-out:   ceil(width / cap) × per-agent time      (queueing)
```

The gap between the two is the time fast items spend idle at barriers, which
is why the pipeline is the default.

**Tokens**

```
tokens ≈ Σ over nodes of (prompt tokens + typical return tokens)
```

Prompt tokens include what the subagent reads to do the job. A six-field
schema of short values returns about 200 tokens; free text returns whatever
the model likes. The journal after the run is the measurement.

## Worked example: nine-source research diamond, three-vote verify

Default cap 3, about 40 s per agent, prompt about 2k tokens, return about 300.

| stage | shape | width | agents | wall-clock (estimate) |
|---|---|---|---|---|
| research | fan-out | 9 sources | 9 | `ceil(9/3) = 3` waves × 40 s = 120 s |
| curate | barrier (cross-set dedupe and rank: earned) | 1 | 1 | 40 s |
| verify | ~12 curated × 3 refuters | 36 | 36 | `ceil(36/3) = 12` waves × 40 s = 480 s |
| synthesize | 1 | 1 | 1 | 40 s |
| **total** | | | **47** | **~680 s** |

Tokens ≈ 47 × 2.3k ≈ **108k** (estimate). Verify is 77% of the agents and 71%
of the clock. Single-vote verify on the ~7 low-impact items saves 14 agents
and four waves (`ceil(22/3) = 8`), 160 s. That is the sentence under the cost
block: which stage dominates, and the one change that moves it.

A pipeline would not help between research and verify, because curate is a
real cross-set barrier. Between verify and synthesize it would help only if
the synthesis did not need every verdict at once; it does. Say so: a barrier
the review defends is one the reader stops questioning.
