---
name: loop-economist
description: "Use when someone asks what their loop or agents cost in tokens, whether a loop is worth running, why it keeps redoing work, whether past runs used the right model, or what sessions load first. Reads transcripts and git. Not for loop design (loop-doctor) or picking a model now (deploy-agents)."
---

# Loop Economist

Measures what a loop or a set of agents **actually did**: every session transcript and every commit
in a window. It reports what one shipped change cost, whether the right actor made it, and what each
session loads before it works (the **preamble**). `loop-doctor` reads the loop's documents; this
skill reads its runs, which is where re-reading and rework show.

```mermaid
flowchart LR
  A["runs.mjs + weight.mjs<br/>transcripts, git, loaded files · read-only"] --> B["the economics<br/>tokens per commit · preamble"]
  B --> C["findings<br/>Leak · Misroute · No-converge · Ill-formed"]
  C --> D["score<br/>6 × 0–5 → verdict"]
  D --> E["prescribe<br/>verifier · routing · subloop · gauntlet · cuts"]
  E --> F{"binding constraint?"}
  F -- the actor --> G["prescriptions"]
  F -- the input --> H["requeue"]
  F -- the design --> I["loop-doctor"]
```

## Guard-rails

Follow `principle-write-nothing-unasked`. On top of it:

- **Never quote a transcript.** Transcripts hold the user's words and code. Cite a session by its id
  and a number only.
- **Read `runs.json` bounded.** Read `derived` and `warnings` in full. Open one entry of `sessions`
  or `git.commits` by id, only when a finding cites it. The full file grows with the window;
  `derived` does not.
- **Label estimates.** Preamble tokens come from character counts, not a bill. Say so.
- Quote every number per `principle-explain-the-number`: the window and the session count sit
  beside every rate.

## Steps

### 1. Collect

```bash
node <skill-dir>/scripts/runs.mjs <repo-path> --since 14d > <scratchpad>/runs.json
jq '{derived, warnings, records, git: {commits: (.git.commits | length), rework: .git.rework}}' <scratchpad>/runs.json
jq --arg id "<session-id>" '.sessions[] | select(.id == $id)' <scratchpad>/runs.json   # one session, when cited
```

The window is at least **20 ticks or 14 days**, whichever is longer, and it goes in the review's
first line. Write the whole review from **one** collection: a rolling window moves, so collect right
before writing and check the figures with
`node <plugin-dir>/evals/bar-check.mjs loop-economist <artifact> --collector <runs.json>`.

No transcripts → the budget dimensions are `NOT MEASURED`. Score the rest from git and the records,
say which numbers you could not see, and never infer tokens from diff sizes.

**Done when:** one `runs.json` exists and you know its window, session count and commit count.

### 2. Read the economics

Use `references/metrics.md` for each metric's band and the cause an out-of-band reading implies.
Start with **tokens per shipping commit** (bookkeeping commits removed), then the three that explain
it: cache hit rate, subagent share, tool calls per edit.

**Done when:** the unit cost and its three explainers are read against their bands.

### 3. Measure the preamble

What every session or tick loads before working: `CLAUDE.md`, `AGENTS.md` and their imports, the
skills loaded at start, and the queue, status and map files the rules say to read.

```bash
node <skill-dir>/scripts/weight.mjs <repo-path> --ticks <N> --since 30d > <scratchpad>/weight.json
```

`--ticks` is how many times the preamble was paid: `derived.inSessionTicks`, the cron cadence times
the window, the loop's records, or the session count for interactive work. Unknown → report per tick
only and say the window total is unknown. Never guess a count.

- Three numbers: per tick, across the window, projected at current growth
  (`references/preamble-budget.md`); plus the share of measured spend when `runs.json` covers the
  same window.
- One row per loaded file, heaviest first, with the file and line that pulls it in. Growth, not
  size, is the finding.
- Cuts in the order of `references/cuts.md`, each with saving per tick and per window, cost and
  risk. Never cut the definition of done, the intent, or a map before checking `toolCallsPerEdit`.

If the user asked only what a session loads, write `references/preamble-report.md` and stop.

**Done when:** every loaded file has a row with its provenance, and every cut has a saving, cost and
risk.

### 4. Write the findings

One row per finding, each citing a session id, a file or a metric:

- **Leak:** spend that kept nothing (a zero-commit session, a fan-out whose output was re-derived, a
  heavy preamble re-read every tick).
- **Misroute:** the wrong actor did the work (`references/agent-fit.md`).
- **No-converge:** thrash, rework, a file the loop cannot leave alone.
- **Ill-formed:** the item had no acceptance test, so no actor could converge.

"Could be more efficient" is not a finding.

**Done when:** every row has a class and evidence.

### 5. Score

Use `references/scorecard.md`: six dimensions 0–5, each with a one-line reason that cites a number,
written before the digit. Show the mean's arithmetic, map it to a verdict (`compounding · productive
· expensive · spinning`), then apply the caps and name each one, including those that do not bind.
A reason citing two out-of-band metrics cannot carry a 3.

**Done when:** six scores (or `NOT MEASURED`), the mean, the verdict and all three caps are written.

### 6. Prescribe

Use `references/patterns.md`, and prescribe only what closes a finding you wrote: the verifier seam,
routing the reading out, cache discipline, a per-tick budget, a persona split, preamble cuts. For an
item one pass cannot reach, a **bounded subloop** (`principle-stop-on-a-rule`) or a **gauntlet**: k
independent attempts, a bar written first, and a judge who wrote none of them. Every prescription
states its cost.

**Done when:** each prescription names the findings it closes and its cost.

### 7. Name the binding constraint

One sentence. It decides the hand-off:

- **The actor** (wrong model, no verifier, unrouted searching) → the prescriptions above, or
  `graph-engineer` when the fix is the shape of the run.
- **The input** (thrash and rework concentrate on items with no acceptance test, or the queue is
  too heavy to read each tick) → `requeue`.
- **The design** (two drivers, no stop, no gate, or one rule loaded from several files) →
  `loop-doctor`.

**Done when:** the sentence names one constraint and its hand-off.

### 8. Write the review

Follow `references/report-template.md` exactly. The crew diagram is drawn from the runs, with the
edges that should not exist. If an earlier review exists, lead with the movement ("296k per shipping
commit, up from 245k"); if none does, call this one a baseline, not a verdict.

**Done when:** the bar check from step 1 passes against the same `runs.json`.

### 9. Apply, only when asked

Each prescription is a separate landing (its own batch, `solo-flow`), diff shown first. Never move
a file and change a rule in one landing.
For the verifier seam, write `references/personas/verifier.md` into the target's
`.claude/agents/verifier.md` with its four slots filled, plus the one rule that calls it before the
commit step. If the check command cannot be established, do not install it, and say why: a verifier
that runs nothing returns green.

**Done when:** each applied prescription is its own landing, or nothing was asked and nothing changed.

## Judgment calls

- **Report tokens per commit as a pair** (billable total and commit count). Either half alone
  misleads.
- **Cache reads are not the bill.** Report them beside the billable total, never inside it.
- **Fan-out is a cost.** Subagent share above half with flat commits is a finding; the fix is fewer
  agents with stated output shapes.
- **An unbuilt query tool is worse than none.** If the rules name an index nobody built, the actor
  greps anyway and the map stays in the preamble. Build the index, prove a query, then cut the map.
- **"Loaded at start" is inferred** from rules that name a file with a read verb. Say which preamble
  rows you could not prove load every tick.

Both scripts take `--self-test`. `evals/gauntlet/BAR.md` and `BAR-preamble.md` are the bars a
blind critic grades the two reports against.

**Reply:** the review's path, then at most 8 lines: the window, the unit cost as a pair, the verdict
and mean, findings by class, the first fix, and the binding constraint with its hand-off. A preamble
report alone: at most 6 lines with the per-tick and window weight, the heaviest file, the top cut and
its saving, and the 90-day projection.
