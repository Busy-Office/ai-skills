---
name: principles-control
description: "Pack of 3 shared rules for the cost of running: guard-the-machine, guard-the-context-window, standard-first. Named by other skills as principles-control#<rule>."
disable-model-invocation: true
---

# Control principles

Load when the cost of running is the risk: agents, suites, long commands, a lot of reading, or a
domain rule an outside authority may settle. Each rule is one short file in `references/`; read only
the one whose **Apply when** fires, and name it as `principles-control#<rule>` in the reply where it
changed a decision.

| rule | apply when |
|---|---|
| [guard-the-machine](references/guard-the-machine.md) | Apply before spawning agents, fanning out a workflow script, running a full suite or long command, or writing an agent's shell commands: at most 3 agents unless the user opts into more, one full suite at a time, short local commands that cannot hang. Not for picking a model (orchestrate#agents). |
| [guard-the-context-window](references/guard-the-context-window.md) | Apply when a task means reading a lot (a search across many files, long logs, transcripts, a big diff) or the session runs long: bulk reading goes to a subagent or script; keep the summary. Not for reading one known short file. |
| [standard-first](references/standard-first.md) | Apply before writing a domain rule, or asking the user one, that an outside authority may settle (rounding, retention, corrections, formats; a law, a standard, how established products behave): open sources by authority, quote them, label each point settled, default or open. Not for technical choices. |

A rule two skills need lives once, here; a skill names it and keeps only what is particular to it.
