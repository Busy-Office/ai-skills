---
name: principle-guard-the-machine
description: "Apply before spawning agents, writing a Workflow script's fan-out or running a test suite: by default at most 3 agents at once and one full test suite at a time, and short commands that finish inside subagents."
---

# Guard the machine

**Apply when** you spawn agents, write or review a Workflow script's fan-out, run a full test suite,
start a long command, or brief a subagent that will run commands.

**The rule.**

- **At most 3 agents at once**, launched by hand or fanned out by a Workflow script. Queue the rest,
  or run the fan-out in waves.
- **One full test suite at a time**, across every agent and the coordinator. Agents run targeted
  tests; the full suite runs once, alone, at the end, by the coordinator.
- **Short commands in subagents.** A subagent runs commands that finish and print a result:
  targeted tests, a bounded window, a timeout. A long silent command (a full suite, a watch mode, a
  server) stalls the agent and can kill the run.
- **A crashed or starved run is not red.** Re-run it alone before judging it.

The agent count and the suite count are defaults. A limit the user or the repository states wins,
higher or lower.

**Why.** Parallel suites and too many agents starve one machine. Runs crash with no summary, which
reads as a red build and spends a round on nothing.

**The sign you skipped it.** Two suites in flight; a fourth agent "just for this"; a subagent that
never returned; a failure that passed when re-run alone.
