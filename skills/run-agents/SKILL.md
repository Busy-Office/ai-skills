---
name: run-agents
description: "Use before spawning or briefing agents, choosing a model per job, fanning out workers, designing or linting a multi-agent Workflow script, or running a multi-model bake-off. Modes: brief (staff and brief agents), workflow (the run's shape), bakeoff (builders race, blind judges pick, graft). Not for a repository's whole harness (check-tooling)."
disable-model-invocation: true
---

# Run agents

**You coordinate; agents do the work.** Pick the mode, read its file, and follow it. Run it as
`/busy-office:run-agents <mode>`, or name it as `run-agents#<mode>`.

| mode | use when | read |
|---|---|---|
| `brief` | before spawning a builder, reviewer, fixer or search agent, choosing the model or agent for a job, writing a brief, checking a batch plan, or fanning out workers | [brief/MODE.md](brief/MODE.md) |
| `workflow` | designing, parallelizing, speeding up, cheapening or reviewing a multi-agent workflow, a Workflow script, or an agent that does A then B then C; verifier placement; stopping a discovery loop | [workflow/MODE.md](workflow/MODE.md) |
| `bakeoff` | a costly, wide-open pick (a schema, an interface, a migration): builders on different model families race on one brief, blind judges pick, the winner may take a graft | [references/bakeoff.md](references/bakeoff.md) |
| `parallel-sizing` | how many builders at once, who is permanent or one-shot, which files no parallel worker may touch | [references/parallel-sizing.md](references/parallel-sizing.md) |

Several fit → `brief` for who and how, `workflow` for the shape, `bakeoff` only when a wrong pick costs
more than the extra builds. Each mode's scripts, references, evals and fixtures sit in its folder:
`workflow/scripts/graph-lint.mjs` lints a Workflow script and `workflow/scripts/dry-run.mjs` tests its
stop rules; `workflow/references/batch.workflow.js` is the batch script.

Limits on agents at once, suites and commands: `rules#guard-the-machine`. Every
round's stop: `decide#stop-on-a-rule`.

**Reply:** as the chosen mode's file says.
