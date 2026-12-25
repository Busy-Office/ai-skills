# Preamble report: structure

Numbers first, then where they go, then the cuts. Prose outside tables and code: **at most 300
words**.

```markdown
# Preamble — <project>

<≤ 40 words: what a run pays before it starts, across how many ticks, and the one file
responsible.>

| | |
|---|---|
| driver path modeled | <the driver and what it invokes; other paths seen in the records> |
| files loaded at wake | N |
| **per tick** | **~Xk tokens** (estimated from characters) |
| across the window | ~X.XM over N ticks |
| share of measured spend | 0.XX — *only when runs.mjs covered the same window* |
| projected in 90 days | ~Xk per tick at current growth |

## What is loaded

| file | lines | ~tokens | share | class | why it is loaded | grew |
|---|---|---|---|---|---|---|
| docs/DESIGN-GRAPH.md | 1 539 | 69k | 0.40 | map | named in CLAUDE.md:47 | +0 |
| docs/LOOP-STATUS.md | 496 | 50k | 0.29 | record | named in loop.ps1 | +166 in 84 commits |

Heaviest first. Every row names the file and line that pulls it in, because that is where the cut
is made. Mark rows you could not prove load every tick, and leave them out of the total.

## The cuts

| # | cut | file | saves / tick | saves / window | cost | risk |
|---|---|---|---|---|---|---|
| 1 | archive done items past 500 lines | docs/BACKLOG.md | ~34k | ~1.8M | one rule | none |
| 2 | read the last 30 lines | docs/LOOP-STATUS.md | ~47k | ~2.5M | one rules line | a sentinel grep would break — check first |

Cut 1 is the largest saving that is also safe (dead weight before on-demand), or the report says
why not. Each cut names its cost and its risk; a cut with no stated risk has not been thought
about.

## What not to cut

<≤ 3 bullets: what is small and load-bearing, and anything whose absence turns into re-derivation,
with the tool-calls-per-edit number if known.>

## Do next (≤ 3)

1. …

---
*Read N files · token figures estimated from character counts · rows not proven to load every
tick: <list> · a file the driver reads but no rule names would be missed · target repo untouched.*
```
