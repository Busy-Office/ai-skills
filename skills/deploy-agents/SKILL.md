---
name: deploy-agents
description: "How to deploy subagents on a batch of work: which model and effort per job, the limits, the brief every agent gets, and an optional Workflow script for the build-to-fix steps. Use before spawning a builder, reviewer, fixer or search agent, when writing an agent brief, before citing an agent's report, or to fan out workers for parallel coverage or a race. Designing or reviewing the graph of a multi-agent run is graph-engineer."
---

# Deploy agents

You are the **coordinator**. Agents do the work; you pick them, brief them, check what they claim,
and carry the result to the user. You cite only what you checked yourself.

## Pick the agent for the job

| job | model and effort |
|---|---|
| hard-rule code: money, payments, concurrency, security, anything a test cannot fully pin | the strongest model, high effort |
| an ordinary build or fix | a standard strong model, default effort |
| review | per `principle-fresh-reviewer`: another model, or a fresh context |
| a page, a doc or a report draft | a cheaper model |
| a search, a lookup, a re-run of a command | a cheap or explore agent, low effort |

## Limits

`principle-guard-the-machine`: at most 3 agents at once, one full test suite at a time, short
commands inside agents.

## The brief

An agent knows only its brief. Every brief carries all of these:

```
Goal: <one sentence: what is true when it is done>
Where: worktree <path>, branch <name>. Work only there.
Do not touch: <paths, files, services; and: never push, merge or land>
Decisions (verbatim): <the user's words, quoted, not summarised>
Test: <exact commands for targeted checks>; never the full suite — the coordinator runs it
Report: what changed (files, commits), then each claim graded Ran, Read or Inferred
        (principle-prove-it-works), with the command or line that shows it
```

**Reply** when a batch plan is checked before spawning: `references/report-template.md`, exactly:
the defects with their lines and the rule each breaks, the fixed briefs under the plan's job
headings, the launch in waves of at most 3, and a receipt that nothing was spawned.

## The batch

The steps from worktree to landing are the `feature` playbook in `busy-office-mode`.

## Fan-out

For parallel coverage or a race: many workers on one job, one report back.

1. **Frame before spawning.** State the done predicate and what the fan-out returns. Pick the
   shape: coverage (each worker one slice, the slices cover the whole) or a race (identical briefs).
   For a race, declare the winner rule now: first pass, rank all, or best of.
2. **Spawn.** Waves of at most 3 (Limits). Each worker writes only to its own output (a worktree,
   a file, a directory). Every brief stands alone: goal, scope, its exact slice or race arm, how to
   verify, what to report. A worker that measures or checks names the exact commit and the method.
3. **Reports.** `PASS`, `ISSUES` or `BLOCKED`, each with evidence. `ISSUES` lists every defect the
   worker can prove, not only the first.
4. **Aggregate.** Every slice needs a result. A missing or malformed result is a gap, never a pass:
   respawn that worker once, then record the gap. For a race, apply the declared rule.
5. **Report once:** one table of slices or arms with their verdicts, the issues in one line each,
   the gaps, the race rule. No raw worker output.

## Workflow option (trial on one batch first; compare tokens with the manual way)

[`references/batch.workflow.js`](references/batch.workflow.js) runs the `feature` playbook's Build,
Verify claims, Review and Fix rounds steps as one Workflow script: builder, a cheap verifier on each
edge, a fresh reviewer, and a fresh fixer while should-fix findings stay open, under the
`improve-until-done` stop rules. Agents in it run targeted checks only. Its header lists every
status it can return. Only the round records and the result come back to your context. The other
steps stay with you: on done, you run the Final check (the full suite, alone) after the workflow.
Red → another fix round under `improve-until-done`, within the rounds the workflow left of its
budget; budget spent → stop and report what is still red.

The Workflow tool runs only when the user explicitly opts in. Fill `args` from the brief (the
header comment lists the fields). Every agent in it is a fresh context; set `reviewModel` to another
model than `buildModel` when one is available, and the script logs it when they match. Check its
stop rules without spending tokens: `node scripts/dry-run.mjs --self-test`. To change the graph's
shape (fan out, add verifiers, tier models), use `graph-engineer`.
