---
name: graph-engineer
description: "Use to design, parallelise, speed up, cheapen or review a multi-agent workflow, a Workflow script or \"an agent that does A then B then C\"; for parallel() or pipeline(), where a verifier goes, stopping a discovery loop, or agent cost. Redraws the chain as a graph and lints scripts. Not for scheduled loops (loop-doctor)."
---

# Graph engineer

**Use it** when someone wants to design, draw, restructure, parallelise, speed up, cheapen or make
more reliable a multi-agent workflow, a Workflow tool script, a subagent pipeline or "this agent that
does A then B then C". Also for: how to split a task across agents, where a verifier goes,
`parallel()` or `pipeline()`, how to make a discovery loop stop, which node can run on a cheaper
model, how many agents a job costs, or a script to review, lint or explain as a graph. The scheduled
loop that wakes on a cadence is `loop-doctor`, `loop-economist` and `loop-atlas`; this
skill is the shape of one run's work.

A linear agent is already a graph, and the worst one: every step waits for the last, one context
holds everything, and one stall kills the run. Redraw it. Cut the arrows that carry no data, fan out
what is independent, merge only where the whole set is needed, put a verifier on the edge a wrong
answer would cross, and make the orchestration code so it runs the same way every time.

The output is **one artifact**, a graph review: the diagram first, the node and edge tables, every
barrier justified, the cost estimate and the script. When asked, the script also goes to the place
the user names. This skill designs and reviews. It never launches a workflow on its own.

```mermaid
flowchart LR
  A["inventory<br/>every 'and then' · what crosses"] --> B["contracts<br/>node shape · edge shape"]
  B --> C["topology<br/>chain · fan-out · pipeline · diamond · route · cycle"]
  C --> D["confidence<br/>verifiers · isolation · convergence"]
  D --> E["tier + cost<br/>model per node · agents · critical path"]
  E --> F["script + lint<br/>graph-lint.mjs → rows"]
  F --> G["review<br/>diagram · tables · script · do-next"]
  G -. only when the user opts in .-> H["run<br/>Workflow tool"]
```

## Guard-rails

- `principle-write-nothing-unasked`: the review and the script go to the scratchpad. A kept script
  (`.claude/workflows/` is the usual home) goes to the path the user names.
- **Never launch the graph yourself.** The Workflow tool runs only on the user's explicit opt-in
  ("run it", "use a workflow", `ultracode`). Hand back the script and say how to run it.
- **Read bounded.** Read the linear agent's prompt or script fully. Read anything it reads (a
  backlog, a log) by header and size only.
- **Every number is derived or labelled an estimate.** Agent counts come from the script. Latency
  and tokens are estimates from the topology, stated as such, with the formula.

## Load only what the job needs

The references are about 9.5k tokens together; no job needs all of them. Read the ones in the job's
row, plus any a lint row points to.

| job | read | skip |
|---|---|---|
| **quick question**: "parallel() or pipeline()?", "where does the verifier go?" | the one reference that answers it | the review; answer in chat in a few lines |
| **design from a chain** | `topologies`, `contracts`, `cost-model`, `report-template`; `verification` if a step checks work | `cycles`, `anti-patterns` |
| **review a script** | `anti-patterns`, `report-template` | the others until a row needs one: G6 → `topologies`, G7 → `contracts`, G8/G9 → `cycles` |
| **cycle of unknown size** | `cycles`, `verification`, `cost-model`, `report-template` | `contracts`, `anti-patterns` |

A quick question gets an answer, not a review: no artifact, no script, no receipt. If the question
hides a design problem, offer the full review in one line.

## Steps

1. **Inventory the chain.** Take the thing as it is (a prompt with "then" in it, a script, a skill, a
   Workflow script) and list every step in order. For each arrow between two steps, name the value
   that leaves one step's output and enters the next step's input. If none does, write `none`. An
   arrow with `none` is not an edge; it is the order someone typed. Cut it. Most of the speed-up
   lives in this cut. What is left is usually two or three independent nodes feeding one that needs
   all of them: a diamond hiding inside the chain. If the chain was hard to inventory (steps with no
   named output, a prompt that reads files nobody listed), say so once: that is the first finding.

   For an existing Workflow script, run the lint first:

   ```bash
   node <skill-dir>/scripts/graph-lint.mjs <script.js> > <scratchpad>/graph-lint.json
   ```

   It returns the shape (agent, parallel, pipeline, loop and phase counts, the static fan-out widths)
   and one row per mechanical finding, with `G` ids from `references/anti-patterns.md`. Rows are
   evidence; the review adds the judgement the lint cannot make.
2. **Give every node and edge a contract** (`references/contracts.md`). A node is one agent with one
   bounded job: explicit input in, validated output out, through a JSON schema on the `agent()` call,
   so the next node consumes a shape instead of parsing prose. An edge is the shape that crosses it,
   named by its data, not its order. **Agents for judgement, code for plumbing.** Flatten, dedupe,
   filter, group and count are the edge, written in plain JavaScript at zero tokens. An `agent()`
   whose prompt begins "combine these" is paying for its own wiring.
3. **Choose the topology** (`references/topologies.md`: the six shapes, when each is right, what each
   costs). Default to `pipeline()`: every item flows through every stage on its own, with no barrier.
   A barrier (`parallel()`, or awaiting a whole set before the next stage) costs the slowest node's
   time at every stage. It is earned only when a stage needs **every** prior result at once: a
   cross-set dedupe, an early exit on the total, a prompt that compares one finding against the
   others. "The stages feel separate" is not a reason; separate is not synchronised. Routing is a
   schema-validated classification followed by an `if` in code: the judgement is the agent's, the
   branch is the script's. `phase()` is a display label and changes nothing about execution; inside
   a stage callback use `opts.phase`, or the labels race.
4. **Buy confidence where a wrong answer costs** (`references/verification.md`). A verifier is a
   different node with a different prompt whose only job is to kill a finding before it crosses the
   edge: N skeptics prompted to refute (adversarial), one lens each such as correctness, security or
   reproduction (perspective-diverse), or N attempts scored by judges (judge panel). Pick by how a
   finding can be wrong. A node that produced the finding cannot verify it; a "self-check" step is
   not a verifier.

   For discovery of unknown size (`references/cycles.md`), loop until K consecutive rounds surface
   nothing new. **Dedupe against everything ever seen, not against what was confirmed**; otherwise
   rejected findings return every round and the loop never runs dry. Every cycle has a counter that
   can reach zero and a budget guard.

   Isolation: a thunk that throws inside `parallel()` resolves to `null` and the others complete;
   `.filter(Boolean)` handles it. `isolation: 'worktree'` solves a different problem: agents
   **writing files in parallel** collide, and a worktree each stops that. It costs setup and disk per
   agent. Use it only for parallel writers, never as a default.
5. **Tier the nodes and estimate the bill** (`references/cost-model.md`). Every subagent inherits the
   session model and effort unless the call overrides it. Bounded, repetitive nodes (extract,
   classify, one-file review) can run a tier down at `effort: 'low'`. The merge, the adjudication and
   the synthesis stay up. Tier by the judgement a node carries, not by where it sits. Then give three
   numbers with their formulas:
   - **agents:** static count × fan-out widths, plus the cycle's expected rounds;
   - **critical path:** for a pipeline, the slowest single-item chain; for barriers, the slowest node
     of every stage, summed;
   - **caps** the run will meet. Concurrency follows `principle-guard-the-machine`: the script keeps
     its limit in flight by chunking any wider fan-out into waves (the pattern is in
     `topologies.md`; the lint flags a fan-out without it as G16). The platform's
     `min(16, CPUs − 2)` per workflow is the ceiling, used only when the user opted into that scale.
     At most 4096 items per `parallel()` or `pipeline()` call, and 1000 agents per run.
6. **Write the script, lint it, close every row.** Plain JavaScript, with `export const meta = {…}`
   first as a pure literal. The body uses `agent()`, `parallel()`, `pipeline()`, `phase()` and
   `log()`. No `Date.now()`, `Math.random()`, argless `new Date()` or filesystem calls. Run the lint
   on what you wrote. The review is not done while a row is open. A false positive is named in the
   review with its reason; the reader sees the same lint.
7. **Write the review** from `references/report-template.md`, exactly: at most 60 words of summary;
   the graph as a mermaid diagram with node ids; the node table (job · in · out schema ·
   model/effort · verifier); the edge table (from · to · what crosses · code or agent); the barrier
   table (each barrier and the cross-item need that earns it); the cost block (agents · critical path
   · caps met · estimated tokens, all labelled estimate); the lint rows and how each was closed; the
   script in one code block; do-next (at most 5); the footer receipt, which also lists the lint rows
   found and closed. Prose outside tables, diagrams and code stays under 450 words.
8. **Run only when the user opts in.** Say how: paste the script into a Workflow call, or save it to
   `.claude/workflows/<name>.js` and run it by name. On "run it", use the Workflow tool with
   `scriptPath`. Read the journal before you diagnose an empty result. Never run because the review
   is finished.

## Files

- `scripts/graph-lint.mjs`: shape summary and mechanical rows over a Workflow script; `--self-test`.
- `references/contracts.md`: node and edge contracts, schemas, plumbing as code.
- `references/topologies.md`: the six shapes, the barrier test, routing.
- `references/verification.md`: adversarial, perspective-diverse, judge panel; when each, what each
  costs.
- `references/cycles.md`: loop-until-dry, dedupe-against-seen, budget loops, convergence guards.
- `references/cost-model.md`: model and effort inheritance, tiering, the caps, agent-count and
  critical-path formulas.
- `references/anti-patterns.md`: the smell catalogue; the lint's `G` ids with the why and the fix.
- `references/report-template.md`: the review, exactly.
- `evals/`: the prompts, and `gauntlet/BAR.md`, the bar a blind critic grades this skill's reviews
  against.

Siblings and hand-offs: `busy-office-mode`'s `references/loop-family.md`.

**Reply:** the review artifact's path, then a terminal summary of at most 8 lines: the shape in one
sentence, agents and critical path, the first thing to change, how to run it.
