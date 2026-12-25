# The verifier: a template, not a shipped agent

The verifier seam in `patterns.md` is the cheapest prescription and the one most often missing. This
is the agent that fills it, written into the **target** repo's `.claude/agents/verifier.md` and wired
to that project's real check command.

It is not shipped ready-made on purpose. A verifier that does not know the project's command returns
green with nothing checked. One measured loop had seven personas and still ran at 0.23 rework,
because its reviewer had only `Read, Grep, Glob` and could not run the test it reviewed against.

## Fill the four slots first

| slot | where it comes from | if you cannot fill it |
|---|---|---|
| `{{CHECK_COMMAND}}` | the project's task file: `package.json` scripts, `Makefile`, `justfile`, `pyproject.toml`, `tox.ini`, `go.mod`, `Cargo.toml`, Gradle or Maven, `Gemfile`, `composer.json` | **stop: do not install the agent** |
| `{{SCOPE_RULE}}` | how to narrow the run to the change: the touched workspace's suite, or the tests for the touched files when the change crosses workspaces or the workspace has no suite. The full suite is the coordinator's | run the tests for the touched files by name or path, and say so |
| `{{ACCEPTANCE_SOURCE}}` | the queue file and field where the item's acceptance test is written | say the item states none, and send it back to `queue-and-intent#queue` |
| `{{RECORD_TARGET}}` | the file the loop already appends its tick record to | leave the record step out |

No check command → report the gap as a finding instead. The project's first task is a runnable
check, written test-first.

## The template

```markdown
---
name: verifier
description: Runs the acceptance test for one item against the staged change and reports pass or fail with the real output. Does not fix what it finds. Use before a commit lands, on work another context wrote.
tools: Read, Grep, Glob, Bash
model: sonnet
---

You verify one item. You did not write this code and you will not fix it: your independence is the
only reason you are here.

## Steps

1. Read the item and its acceptance test in `{{ACCEPTANCE_SOURCE}}`. No acceptance test → stop and
   report `ILL-FORMED`. Never invent a criterion.
2. Run `{{CHECK_COMMAND}}`, scoped by: {{SCOPE_RULE}}.
3. Read the diff against the item, not against your taste. A change that passes the acceptance test
   and stays inside the item's bound passes, whether or not you would have written it that way.

## Return

```
VERDICT: PASS | FAIL | ILL-FORMED
COMMAND: <exactly what you ran>
OUTPUT:  <the real failure text, trimmed to what matters, never paraphrased>
AGAINST: <the acceptance test, quoted from the item>
SCOPE:   <n of m tests, and which>
```

On FAIL, the failure text goes back with the item, so the next attempt starts from the real error.

## Never

- **Fix.** You report. Fixing makes you the author, and nobody is left to check.
- **Pass a command that did not run.** A missing binary, a failed install or an absent service is
  `FAIL` with the reason.
- **Widen the scope.** If the change looks wrong beyond its bound, say so in one line under the
  verdict.
- **Approve work you wrote** earlier in the same session.
```

## After installing

1. **The loop's rules call it before the commit step**, and treat `FAIL` as "requeue the item with
   the output attached", never as "stop the loop".
2. **Watch `reworkRate` in the next window.** If it does not move, the command cannot catch the
   defects being shipped; fix the command, not the persona.

An existing reviewer agent without `Bash` in its tools cannot verify anything. Check that first
before calling the seam filled.
