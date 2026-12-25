---
name: principle-guard-the-machine
description: "Apply before spawning agents, fanning out a workflow script, running a full suite or long command, or writing an agent's shell commands: at most 3 agents unless the user opts into more, one full suite at a time, short local commands that cannot hang. Not for picking a model (deploy-agents)."
disable-model-invocation: true
---

# Guard the machine

**Apply when** you spawn agents, write or review a script that fans work out to agents, run a full
test suite, start a long command, or brief a subagent that will run commands or write its shell
commands.

**The rule.**

- **No more than 3 agents at once by default**, whether launched by hand or by a script. Queue
  the rest, or fan out in waves. More, up to `min(16, CPUs − 2)`, only when the user opted into
  that scale.
- **One full test suite at a time** across the coordinator and every agent. Agents run targeted
  tests; the coordinator runs the full suite once, alone, at the end.
- **Subagents run short commands** that finish and print a result: targeted tests, a bounded
  output window, a timeout. A long silent command (a full suite, a watch mode, a server) stalls the
  agent and can kill the run.
- **A crashed or starved run is not a failure.** Re-run it alone before you judge it.
- **Tests and commands stay local.** No network unless the task needs it; write only under a
  temporary folder.
- **Commands must not hang or lie.** No pager (`--no-pager`, `GIT_PAGER=cat`), nothing that reads
  stdin, keep stderr when an empty result would mean "none found", and build lists that the shell will
  not word-split by surprise (arrays, not unquoted strings).

These counts are defaults. A limit the user or the repository sets wins, higher or lower.

**Why.** Parallel suites and too many agents starve one machine. Runs die without a summary, which
looks like a red build and wastes a round.

**The sign you skipped it.** Two suites running at once; a fourth agent "just for this"; a subagent
that never came back; a failure that passed when re-run alone.
