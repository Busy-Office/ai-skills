---
name: loop-economist
description: "Reads session transcripts and git to report what a loop's or agents' runs cost and shipped, and what each session loads before it starts: tokens per commit, rework, thrash, agent fit, preamble weight. Use when someone asks what their loop or agents cost, whether it is worth running, why it redoes work, or which model should do it."
---

# Loop Economist

`loop-doctor` reads a loop's documents and asks whether the design is sound. This skill reads what
the loop **actually did** (every session transcript and every commit in a window) and asks what a
unit of shipped change cost, and whether the right crew produced it. It also measures the
**preamble**: what every session or tick loads before it does any work.

A loop can score well on its documents and still spend forty thousand tokens a tick re-reading a
codebase to change one line, or ship and un-ship the same file four times. Only the runs show that.

```mermaid
flowchart LR
  A["runs.mjs + weight.mjs<br/>transcripts, git, loaded files · read-only"] --> B["the economics<br/>tokens per commit · preamble"]
  B --> C["findings<br/>Leak · Misroute · No-converge · Ill-formed"]
  C --> D["score<br/>6 × 0–5 → verdict"]
  D --> E["prescribe<br/>verifier · routing · subloop · gauntlet · cuts"]
  E --> F{"binding constraint?"}
  F -- the actor --> G["review"]
  F -- the input --> H["requeue"]
  F -- the design --> I["loop-doctor"]
```

## The guard-rail

`principle-write-nothing-unasked`, and:

- **Never quote a transcript.** Sessions hold the user's own words and code. Cite a session by id
  and a metric, never by content.
- **Read bounded** means: `derived` and `warnings` fully; `sessions` and `git.commits` by id only,
  when a finding needs that one entry. Never the full `runs.json`: it scales with the window,
  `derived` does not.
- **Estimates are labelled.** Preamble token figures come from character counts, not a bill.
- **The receipt** names the transcripts read, the window, the commits, and what the preamble
  collector could not prove.

## Workflow

### 1. Collect

```bash
node <skill-dir>/scripts/runs.mjs <repo-path> --since 14d > <scratchpad>/runs.json
jq '{derived, warnings, records, git: {commits: (.git.commits | length), rework: .git.rework}}' <scratchpad>/runs.json
```

`derived` carries every rate this review reports: tokens per commit, cache hit rate, subagent share,
rework rate, the session-id lists for thrash and zero-commit. It costs a few hundred tokens at any
window. Pull one session only when a finding must cite it:

```bash
jq --arg id "<session-id>" '.sessions[] | select(.id == $id)' <scratchpad>/runs.json
```

Pick the window from the loop's cadence: at least **20 ticks or 14 days**, whichever is longer. Say
the window in the first line of the review; every rate is meaningless without it.

**Write the review from one collection, and quote that collection's numbers.** A rolling window
moves. Re-run the collector right before writing, and check with
`node evals/bar-check.mjs loop-economist <artifact> --collector <run.json>`.

No transcripts → the budget half is `NOT MEASURED`. Score effectiveness, plan quality and
convergence from git and the records, and say which numbers you could not see. Do not infer tokens
from diff sizes.

### 2. Read the economics

`references/metrics.md`: each metric with its band and the cause a reading out of band implies.
Establish **tokens per commit** first. Then the three that explain it: cache hit rate, subagent
share, tool calls per edit.

### 3. Measure the preamble

What each session or tick loads before working: `CLAUDE.md`, `AGENTS.md`, their imports, the skills
loaded at start, the queue, status and map files the rules tell it to read.

```bash
node <skill-dir>/scripts/weight.mjs <repo-path> --ticks <N> --since 30d > <scratchpad>/weight.json
```

`--ticks` is how often the preamble was paid: `derived.inSessionTicks`, cron cadence × window, the
loop's records, or the session count for interactive work. Unknown → report per tick only and say
the window total is unknown; never guess one.

- **The numbers:** per tick, across the window, projected at current growth
  (`references/preamble-budget.md`). With `runs.json` for the same window, also as a share of
  measured spend.
- **One row per loaded file**, sorted by weight, each with the file and line that pulls it in.
  "Context is too big" is not a finding.
- **What to cut**, in the order of `references/cuts.md`: dead, then elsewhere, then on demand. Each
  cut carries its saving per tick and per window, its cost and its risk. Then what not to cut: the
  definition of done, the intent, and anything whose absence turns into re-derivation (check
  `toolCallsPerEdit` before cutting a map).
- **Growth is the finding, not size.** A file that gains lines every tick charges the growth to
  every later run.

Asked only what a session loads → write `references/preamble-report.md` and stop here.

### 4. Find the findings

One row per finding, classified:

- **Leak:** spend that produced no kept change (a zero-commit session, a fan-out whose output was
  re-derived, a heavy preamble re-read every tick).
- **Misroute:** the wrong actor did the work (`references/agent-fit.md`).
- **No-converge:** thrash, rework, a file the loop cannot leave alone.
- **Ill-formed:** the item had no acceptance test; no actor could have converged.

Each row cites a session id, a file or a metric. "Could be more efficient" is not a row.

### 5. Score

`references/scorecard.md`. Six dimensions 0–5, a one-line reason each citing a number, mean →
verdict (`compounding · productive · expensive · spinning`), then the caps: nothing shipped caps at
*spinning*; more than three human turns a run caps at *productive*; rework over 0.4 caps at
*expensive*.

Show the mean's arithmetic and name every cap, including the ones that do not bind. Write the reason
before the digit. A reason citing two out-of-band metrics cannot carry a 3.

### 6. Prescribe

`references/patterns.md`, and only what closes a finding you wrote: verifier seam, route the reading
out, cache discipline, per-tick budget, persona split, preamble cuts, and for items one pass cannot
reach a **bounded subloop** (`principle-stop-on-a-rule`) or a **gauntlet** (k independent attempts,
a bar written first, a judge that wrote none of them). Give every prescription its cost.

### 7. Name the binding constraint

One sentence. It decides the hand-off:

- **the actor:** wrong model, no verifier, unrouted searching → the prescriptions above.
- **the input:** thrash and rework concentrate on items with no acceptance test, or the queue is too
  heavy to read each tick → say so and hand off to **`requeue`**.
- **the design:** the tick itself is unsound (two drivers, no stop, no gate), or the same rule is
  loaded from several files → hand off to **`loop-doctor`**.

### 8. Compare against the last review

Where an earlier review exists, lead with the movement ("296k per shipping commit, up from 245k").
Where none does, say the review is a baseline, not a verdict.

### 9. Write the review

`references/report-template.md`, exactly: ≤ 60 words, the economics table, the crew diagram drawn
from the runs (including the edges that should not exist), the score block, findings, non-converging
runs, prescriptions, do-next (≤ 5), footer receipt. Then a terminal summary of ≤ 8 lines.

### 10. Apply, only when asked

One commit per prescription, diff shown first. Never move a file and change a rule in the same
commit. For the verifier seam, write `references/personas/verifier.md` into the target repo's
`.claude/agents/verifier.md` with its four slots filled from the project, plus the one rule that
calls it before the commit step. If the check command cannot be established, do not install it and
say why: an unwired verifier returns green without running anything.

## Judgement calls

**Tokens per commit is a ratio, and both halves lie alone.** Always report the pair.

**Cache reads are not the bill.** Report them beside the billable total, never inside it.

**Fan-out is a cost, not a virtue.** Subagent share above half with flat commits is a finding; the
fix is fewer agents with stated output shapes.

**One window is a sample.** Quote the session count next to every rate.

**A query tool the rules name but nobody built is worse than silence.** The actor greps anyway and
the map stays in the preamble. Build the index first, then cut the map (`references/cuts.md`).

**"Loaded at start" is a heuristic.** It is inferred from rules that name a file with a read verb.
Say which preamble rows you could not prove load every tick.

## Files

- `scripts/runs.mjs`: transcripts and git collector; `--self-test`.
- `scripts/weight.mjs`: preamble collector; `--self-test`.
- `references/metrics.md`, `references/scorecard.md`, `references/agent-fit.md`,
  `references/patterns.md`, `references/personas/verifier.md`, `references/report-template.md`.
- `references/preamble-budget.md`, `references/cuts.md`, `references/preamble-report.md`.
- `evals/`: the prompts; `gauntlet/BAR.md` and `gauntlet/BAR-preamble.md`, the bars a blind critic
  grades against.

Siblings and hand-offs: `busy-office-mode`'s `references/loop-family.md`.
