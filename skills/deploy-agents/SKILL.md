---
name: deploy-agents
description: "Use before spawning a builder, reviewer, fixer or search agent, writing an agent brief, checking a batch plan, or fanning out workers for coverage or a race. Sets model and effort per job, the brief every agent gets, and a Workflow script for fix rounds. Not for graph design (graph-engineer)."
---

# Deploy agents

**You coordinate; agents do the work.** You choose each agent, write its brief, check what it
returns and carry the result to the user. An agent's report is a claim until you check it
(`principle-prove-it-works`). The shape of a multi-agent run (where to fan out, merge, verify) is
`graph-engineer`; this skill is how you staff and launch it.

## Steps

1. **Match the agent to the job.**

   | job | model and effort |
   |---|---|
   | code a test cannot fully pin: money, payments, concurrency, security | strongest model, high effort |
   | an ordinary build or fix | a standard strong model, default effort |
   | a review | another model or a fresh context (`principle-fresh-reviewer`) |
   | a page, doc or report draft | a cheaper model |
   | a search, a lookup, re-running a command | a cheap or explore agent, low effort |

   Done when: every job has a row and a model.
2. **Stay inside the limits.** How many agents at once, one full suite at a time and short
   commands inside agents are `principle-guard-the-machine`. A limit the user or repository sets
   wins.
   Done when: the launch is in waves that fit.
3. **Brief each agent.** It knows nothing but its brief, so every brief has all six fields:

   ```
   Goal: <one sentence: what is true when it is done, and the check that shows it>
   Where: worktree <path>, branch <name>. Work only there.
   Do not touch: <paths, files, services>; never push, merge or land.
   Decisions (verbatim): <the user's words, quoted, never paraphrased>
   Test: <exact targeted commands>; never the full suite, the coordinator runs it
   Report: what changed (files, commits), each claim graded Ran, Read or Inferred
           (principle-prove-it-works), with the command or line behind it
   ```

   "Until it is good" is not a Goal: an agent with no stop has no reason to return.
   Done when: no field is missing or vague.
4. **Run it.** The worktree-to-landing steps are the `feature` playbook in `busy-office-mode`.
   Re-check each claim before you pass it on.
   Done when: every claim you cite is Ran or Read by you.

## Fan-out

Many workers on one job, one answer back.

1. **Frame first.** Write the done condition and what comes back. Choose coverage (each worker
   owns one slice; the slices cover the whole) or a race (identical briefs). For a race, fix the
   winner rule now: first pass, rank all, or best of.
2. **Launch in waves.** Each worker writes only to its own output (worktree, file or folder). Each
   brief stands alone: its slice or arm, how to check, what to report. A worker that measures names
   the exact commit and method.
3. **Workers answer** `PASS`, `ISSUES` or `BLOCKED`, with evidence. `ISSUES` lists every defect the
   worker can prove, not just the first.
4. **Merge.** Every slice needs an answer. A missing or malformed one is a gap, never a pass:
   relaunch that worker once, then record the gap. For a race, apply the rule you fixed.
5. **Report once:** one table of slices or arms and verdicts, one line per issue, the gaps, the
   race rule. No raw worker output.

## Workflow script

[`references/batch.workflow.js`](references/batch.workflow.js) runs Build, Verify claims, Review
and Fix rounds as one Workflow: a builder, a cheap verifier after each build or fix, a fresh
reviewer, and a fresh fixer while should-fix findings stay open. It stops on the
`principle-stop-on-a-rule` rules; its header lists every status and every `args` field.

- Run it only when the user opted in to a Workflow.
- Fill `args` from the brief. Give `reviewModel` a different model from `buildModel` when you can;
  the script logs a match.
- Agents inside run targeted checks only. After `done`, run the full suite yourself, alone. Red
  means another fix round within the rounds the workflow left; none left means stop and report
  what is red.
- Test its stop rules for free: `node scripts/dry-run.mjs --self-test`.

**Reply** when checking a batch plan before launch: [`references/report-template.md`](references/report-template.md)
exactly: each defect with its line and the rule it breaks, the fixed briefs under the plan's job
headings, the launch in waves, and a receipt that nothing was spawned.
