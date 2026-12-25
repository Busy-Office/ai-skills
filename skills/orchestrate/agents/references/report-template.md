# Batch plan check

The reply when you check a batch plan before launching anything: the defects, the fixed briefs,
the launch order. Prose outside tables and code blocks stays **≤ 300 words**. Each brief is its own
code block so it pastes straight into the spawn.

````markdown
# <batch>: <N defects>, <jobs already right>

<≤ 50 words: the most costly defects, and which briefs stand as written.>

## Defects

| defect | where | rule it breaks | fix |
|---|---|---|---|
| <the problem> | `<file>:<line>` | <brief field, job-table row or limit> | <the fix> |

## Fixed briefs

### <job id>: <the plan's job heading>

```text
Model: <model and effort, per the job table>
Goal: <what is true when it is done; done when <check> passes>
Where: worktree <path>, branch <name>. Work only there.
Do not touch: <paths>; never push, merge or land.
Decisions (verbatim): "<the user's words>"
Test: <targeted commands>; never the full suite, the coordinator runs it
Report: what changed (files, commits), each claim graded Ran, Read or Inferred
```

### <job id>: <job>

Unchanged: `<plan>:<lines>`.

## Launch

1. Wave 1: <jobs, within the agent limit>.
2. Wave 2: <a review once the job it reviews is back>, <…>.
3. The coordinator runs the full suite once, alone, after the last wave.

---
*Read N files (<names>) · nothing spawned, no test run.*
````

- **Defects:** one row each, with `file:line` and the rule: a brief field (Goal, Where, Do not
  touch, Decisions, Test, Report), the job table, or a limit.
- **Fixed briefs:** under the plan's own job headings, every field filled. A brief already right is
  named unchanged, not rewritten.
- **Launch:** waves within `principles-control#guard-the-machine`, ≤ 5 lines.
- **Receipt:** nothing spawned, no Workflow or test started.
