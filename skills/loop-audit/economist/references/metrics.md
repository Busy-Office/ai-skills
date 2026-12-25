# Metrics

Every number here comes from `runs.mjs`. A number alone is not a finding; a number outside its band,
with the cause it implies, is.

## Budget: what the loop spends

| metric | how it is computed | how to read it |
|---|---|---|
| `billableTokens` | input + output + cache creation, over all sessions | the window's bill. Cache reads are not in it; report them separately |
| `tokensPerCommit` | billable ÷ commits | the unit cost only if every commit shipped something. Never quote it alone |
| `tokensPerShippingCommit` | billable ÷ commits that touched more than the loop's own records | **the honest unit cost; lead with it** |
| `commitsByKind`, `recordOnlyShare` | commits split into code, mixed and record-only | how much of the count is bookkeeping |
| `tokensPerSession` | billable ÷ sessions | run size. Rising while `tokensPerCommit` stays flat means bigger runs, not worse ones |
| `cacheHitRate` | cache read ÷ (cache read + cache creation + input) | **below 0.6** with many short runs: the loop rebuilds its context every tick |
| `outputTokens`, `thinkingShare` | thinking ÷ output | **above 0.6** on routine work: the actor reasons where a written rule would do |
| `sidechainShare` | subagent tokens ÷ billable | **above 0.5** with flat commits: the crew researches more than it ships |
| `perAgent[type]` | per subagent type: runs, tokens, `avgTokensPerRun`, model, `topTools` | what one summon of each really costs. Agent-fit decisions need this number |
| `commitCoverage` | `git commit` calls in the transcripts ÷ commits in the window | **below 0.5**: the transcripts and the commits are different populations (see below) |
| `minutesTotal` | wall clock | pair with tokens; cheap-but-slow and fast-but-costly need opposite fixes |

Bands for cost are per project: set the baseline from the window and compare within it. Quote no
money unless the user gives a rate.

## Effectiveness: what the loop produced

| metric | how to read it |
|---|---|
| `commits`, `insertions` / `deletions` | delivered change. Zero commits over a full window is the headline, whatever the score |
| `zeroCommitSessions` | sessions that spent over 20k tokens and edited nothing |
| `records[].openItems` / `doneItems` | queue movement. Done flat while tokens rise is a stall |
| `reworkCommits`, `reworkRate` | fix, revert or redo commits touching a file an earlier commit in the window touched. **Above 0.25**: the loop ships before it verifies |
| `churnFiles` | files touched in three or more commits; where the loop cannot converge |

## Convergence: did one run get there

| metric | how to read it |
|---|---|
| `thrashSessions` | a session repeated one identical call three or more times. Retrying without changing the input will not converge |
| `toolErrorRate` | failed calls ÷ calls. **Above 0.15**: the actor works blind (wrong paths, missing permission, absent command) |
| `toolCallsPerEdit` | search-and-read cost per change. **Above 25**: no map; it rediscovers the codebase every run |
| `interrupts` | a person stopped the run mid-flight |

A thrash session, or a churn file with a rework commit, is the evidence a subloop or gauntlet needs.
A hunch that the task is hard is not.

## Autonomy load: what it cost a person

`humanTurnsPerSession` **above 3** on a loop that claims to run alone is an Invalid finding, not a
preference. Also report `interrupts` and gate-log entries per commit. Autonomy load is a headline
number and a cap on the verdict, not a scored dimension.

## Plan quality: was the work a task before it started

From the records, not the tokens: the share of open items with a stated acceptance test;
`vagueItems` (open items worded only as judgment, such as *improve*, *review*, *clean up*); and
whether the sessions that thrashed were on vague items. If they were, the run failed because the
item was not yet a task, and that routes to `queue-and-intent#queue`, not to a bigger model.

## Agent fit

`modelMix` and `subagentMix` say who did the work; `topTools` says what they did. Judge against
`agent-fit.md`. Look for two failures:

- **Over-powered:** the strongest model spending its output on reading files, renaming, formatting
  or grepping logs.
- **Under-powered or unrouted:** no subagent on work whose evidence is a wide search (high
  `toolCallsPerEdit`, Grep and Glob dominate `topTools`), or the context that wrote the code also
  verified it.

## The bookkeeping trap

A loop that commits its own log every tick makes commits that ship nothing. They enter the
denominator, so the unit cost falls as bookkeeping rises. Across real projects `recordOnlyShare` has
ranged from 0 to 0.57, and removing it has moved a unit cost by up to 2.3× and reversed which
project looked cheapest. Report both figures and lead with the corrected one:

> 216M billable over 779 shipping commits: **245k each**. A further 1,250 commits (57%) touched only
> the loop's records; counting them gives 106k, which is the number not to quote.

The same applies to `reworkRate`: a bookkeeping commit cannot be rework, so frequent log commits
flatter it.

## The population trap

A headless run (a cron driver, a CI job, a remote session) leaves no local transcript, but its
commits are in git. Dividing one by the other gives a confident number about two populations.

`commitCoverage` counts `git commit` calls in the transcripts, not session timespans: one long
interactive session spans every commit and proves nothing. Above 1 is normal (retries and amends
count). Below 0.5, most of the work is invisible: report the unit cost over covered commits, or mark
it `NOT MEASURED` and say which runs you could not see.

## Honesty

- No transcripts → the budget half is `NOT MEASURED`. Never infer tokens from commit sizes.
- One window is a sample: give the window and session count with every rate.
- State correlation as correlation. "Both thrashing sessions were on the same vague item" is
  evidence; "vague items cause thrash" is not.
