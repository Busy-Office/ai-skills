---
name: orchestrate
description: "Use before spawning or briefing agents, choosing a model per job, fanning out workers, designing or linting a multi-agent Workflow script, or running a multi-model bake-off. Modes: agents (staff and brief), graph (the run's shape), arena (builders race, blind judges pick, graft). Not for scheduled loops (loop-audit)."
disable-model-invocation: true
---

# Orchestrate

**You coordinate; agents do the work.** Pick the mode, read its file, and follow it. Run it as
`/busy-office:orchestrate <mode>`, or name it as `orchestrate#<mode>`.

| mode | use when | read |
|---|---|---|
| `agents` | before spawning a builder, reviewer, fixer or search agent, choosing the model or agent for a job, writing a brief, checking a batch plan, or fanning out workers | [agents/MODE.md](agents/MODE.md) |
| `graph` | designing, parallelizing, speeding up, cheapening or reviewing a multi-agent workflow, a Workflow script, or an agent that does A then B then C; verifier placement; stopping a discovery loop | [graph/MODE.md](graph/MODE.md) |
| `arena` | a costly, wide-open pick (a schema, an interface, a migration): builders on different model families race on one brief, blind judges pick, the winner may take a graft | [references/arena.md](references/arena.md) |

Several fit → `agents` for who and how, `graph` for the shape, `arena` only when a wrong pick costs
more than the extra builds. Each mode's scripts, references, evals and fixtures sit in its folder:
`graph/scripts/graph-lint.mjs` lints a Workflow script and `graph/scripts/dry-run.mjs` tests its stop
rules; `graph/references/batch.workflow.js` is the batch script.

Limits on agents at once, suites and commands: `principles-control#guard-the-machine`. Every
round's stop: `decision#stop-on-a-rule`.

**Reply:** as the chosen mode's file says.
