# Tool levers

Detail for the `harness` skill. An agent uses a repository command well when it can find it, read
its output, recover from its errors and run it safely. Check each command against every lever.

| lever | the rule | the check |
|---|---|---|
| **deep and composable** | one command does one job end to end (build, seed, test one module, land); commands chain without glue scripts | the common task is one command, not five |
| **JSON on stdout** | machine output as JSON (or JSON Lines) on stdout with a stable shape; human notes on stderr; a `--json` flag where the default is human text | piping stdout into a JSON parser works |
| **rich `--help`** | every command and subcommand explains its arguments, defaults, side effects and one example | `--help` alone is enough to run it right |
| **dry run** | every destructive or outward action (delete, migrate, deploy, send, reset) has `--dry-run` showing exactly what would change, and needs an explicit flag or confirmation to act | the dry run changes nothing and lists every effect |
| **bounded output** | output is capped by default (`--limit`, a summary line, a path to the full log); no unbounded dumps into the agent's context (`principles-control#guard-the-context-window`) | the default run prints under a page |
| **actionable errors** | an error says what failed, why, and the exact next command to run | a failure message ends in a runnable command |
| **deterministic exit codes** | 0 success, a fixed non-zero per failure class, documented; never 0 on failure | each documented failure returns its code |
| **no hidden prompts** | runs non-interactively; a missing input is an error naming the flag, never a prompt that hangs (`principles-control#guard-the-machine`) | it finishes with stdin closed |
| **safe by construction** | processes start with argument lists, never a shell string built from input | a `$(...)` in an argument is data |

A command missing a lever is a row in the audit, with the smallest change that adds it.
