---
name: graph-engineer
description: "Use to design, parallelize, speed up, cheapen or review a multi-agent workflow, Workflow script, or agent that does A then B then C: parallel() or pipeline(), verifier placement, stopping a discovery loop. Owns and lints Workflow scripts. Not for scheduled loops (loop-doctor) or briefing and sizing single agents (deploy-agents)."
---

# Graph engineer

A step-by-step agent is already a graph, and the worst one: each step waits
for the last, one context holds everything, and one stall ends the run. This
skill redraws it. Cut the arrows that carry no data, fan out what is
independent, merge only where the whole set is needed, put a verifier on the
edge a wrong answer would cross, and write orchestration code that runs the
same way every time.

It covers the shape of one run's work. The loop that wakes on a schedule is
`loop-doctor`, `loop-economist` and `loop-atlas`.

The output is one artifact, a graph review: diagram first, then node, edge and
barrier tables, the cost estimate, lint rows and the script.

## Rules

- `principle-write-nothing-unasked`: the review and the script go to the
  scratchpad. A script the user wants kept goes to the path they name
  (`.claude/workflows/` is the usual home).
- **Never launch the workflow yourself.** Run it only when the user opts in
  ("run it", "use a workflow", `ultracode`). Otherwise hand back the script and say how to
  run it.
- **Read bounded.** Read the agent's prompt or script in full. Read what it
  reads (a backlog, a log) by header and size only.
- **Derive every number or label it.** Agent counts come from the script.
  Latency and tokens are estimates from the topology, labeled *estimate*, with
  the formula.

## Read only what the job needs

| job | read | skip |
|---|---|---|
| quick question ("parallel() or pipeline()?", "where does the verifier go?") | the one reference that answers it | the review: answer in a few lines of chat |
| design from a chain | `topologies`, `contracts`, `cost-model`, `report-template`; `verification` if a step checks work | `cycles`, `anti-patterns` |
| review a script | `anti-patterns`, `report-template` | the rest until a lint row points there: G6 → `topologies`, G7 → `contracts`, G8 or G9 → `cycles` |
| loop of unknown size | `cycles`, `verification`, `cost-model`, `report-template` | `contracts`, `anti-patterns` |

A quick question gets an answer: no artifact, script or receipt. If it hides
a design problem, offer the full review in one line.

## Steps

1. **Inventory the chain.** List every step in order. For each arrow, name the
   value that leaves one step's output and enters the next step's input, or
   write `none`. An arrow with `none` is only the order someone typed: cut it.
   Most of the speed-up comes from this cut, and what remains is usually a
   diamond: a few independent nodes feeding one that needs them all. If steps
   have no named output, or read files nobody listed, that is the first
   finding. For an existing Workflow script, run the lint first:

   ```bash
   node <skill-dir>/scripts/graph-lint.mjs <script.js> > <scratchpad>/graph-lint.json
   ```

   It returns the shape (agent, parallel, pipeline, loop and phase counts,
   fan-out widths) and one row per mechanical finding, with `G` ids from
   `references/anti-patterns.md`. Rows are evidence; the review adds the
   judgment.
   **Done when:** every arrow has a value or `none`.

2. **Contract every node and edge** (`references/contracts.md`). A node is one
   agent with one job, explicit input, and output validated by a JSON schema
   on the `agent()` call. An edge is named by the data that crosses it.
   Agents judge; code does the plumbing. Flatten, dedupe, filter, group and
   count are plain JavaScript at zero tokens.
   **Done when:** every node has a schema (or is a terminal text node for a person)
   and no `agent()` only rearranges data.

3. **Choose the topology** (`references/topologies.md`). Default to
   `pipeline()`. A barrier (`parallel()` between stages, or awaiting a whole
   set) costs the slowest node's time at every stage. It is earned only when a
   stage needs every prior result at once: a cross-set dedupe, an early exit on
   the total, or a prompt that compares items. Routing is a schema-validated
   classification and an `if` in code. Inside a stage callback, use
   `opts.phase`, never `phase()`.
   **Done when:** each barrier has its cross-item need written down.

4. **Put verification where a wrong answer costs** (`references/verification.md`).
   A verifier is a separate node with a different prompt whose only job is to
   kill the finding. The node that produced a finding cannot verify it. Pick
   the pattern by how the finding can be wrong. For discovery of unknown size
   (`references/cycles.md`), loop until K rounds in a row find nothing new,
   dedupe against everything ever seen (not against what was confirmed), and
   give every loop a counter that reaches zero and a budget guard. Use
   `isolation: 'worktree'` only for agents that write files in parallel.
   **Done when:** no node checks its own work and every loop provably stops.

5. **Tier the nodes and estimate the bill** (`references/cost-model.md`).
   Every subagent inherits the session's model and effort unless overridden.
   Bounded, repetitive nodes run a tier down at `effort: 'low'`; the merge,
   the judging and the synthesis stay up. Give three numbers with formulas:
   agents, critical path, and the caps the run will meet. Concurrency follows
   the agent cap of `principle-guard-the-machine`, wider fan-outs chunked
   into waves. At most 4096 items per `parallel()` or `pipeline()` call,
   1000 agents per run.
   **Done when:** each number carries *estimate* and its formula.

6. **Write the script, lint it, close every row.** Plain JavaScript with
   `export const meta = {…}` first, as a pure literal. Use `agent()`,
   `parallel()`, `pipeline()`, `phase()` and `log()`. No `Date.now()`,
   `Math.random()`, argless `new Date()`, filesystem or Node calls. Lint what
   you wrote.
   **Done when:** the lint shows zero rows, or each remaining row is named in the
   review as a false positive with its reason.

7. **Write the review** exactly as `references/report-template.md` lays it out:
   at most 60 words before the mermaid diagram, prose outside tables, diagrams
   and code under 450 words, at most 5 do-next items, and a footer receipt
   with the lint rows found and closed.
   **Done when:** the script in the review is the script that was linted.

8. **Run only on opt-in.** Say how to run it: paste it into a Workflow call, or
   save it to `.claude/workflows/<name>.js` and run it by name. On "run it",
   use the Workflow tool with `scriptPath`, and read the journal before
   diagnosing an empty result.

## The batch script

[`references/batch.workflow.js`](references/batch.workflow.js) runs Build, Verify claims, Review
and Fix rounds as one Workflow: a builder, a cheap verifier after each build or fix, a fresh
reviewer, and a fresh fixer while should-fix findings stay open. It stops on the
`principle-stop-on-a-rule` rules; its header lists every status and every `args` field.
A fixed finding that comes back stops it with `returning finding`, not `plateau`: run
`principle-attack-the-premise` on the belief behind it next.

- Run it only when the user opted in to a Workflow.
- Fill `args` from the briefs `deploy-agents` writes. Give `reviewModel` a different model from
  `buildModel` when you can; the script logs a match.
- Agents inside run targeted checks only. After `done`, run the full suite yourself, alone. Red
  means another fix round within the rounds the workflow left; none left means stop and report
  what is red.
- Test its stop rules for free: `node <skill-dir>/scripts/dry-run.mjs --self-test`.

## Files

- `scripts/graph-lint.mjs`: shape summary and lint rows for a Workflow script;
  `--self-test`.
- `scripts/dry-run.mjs`: runs `references/batch.workflow.js` against scripted agents;
  `--self-test`.
- `references/contracts.md`: node and edge contracts, schemas, plumbing as
  code.
- `references/topologies.md`: the six shapes, waves, the barrier test,
  routing.
- `references/verification.md`: verifier patterns, when each fits, what each
  costs.
- `references/cycles.md`: loops that converge and their guards.
- `references/cost-model.md`: inheritance, tiering, caps, the formulas.
- `references/anti-patterns.md`: the lint's `G` ids, and what the lint cannot
  see.
- `references/report-template.md`: the review layout.
- `evals/`: prompts, fixtures, and `gauntlet/BAR.md`, the bar a blind critic
  grades reviews against.

Sibling skills and hand-offs: `busy-office-mode`'s `references/loop-family.md`.

**Reply:** the review's path, then at most 8 lines: the shape in one sentence,
agents and critical path, the first thing to change, and how to run it.
