# Gauntlet rounds — loop-economist (history)

Moved out of the shipped skill in 0.34.0.

One row per round, appended, never rewritten. The artifacts graded here were
produced on a private project, so they are described rather than committed —
the verdicts and the fixes they forced are the record. A public fixture round
is the next thing this table needs. Artifact cells are repo-relative
so a reader can open what was graded. Budget: three rounds; if not PASS by
round 3, stop and report the gap rather than lower the bar.

Grading a run review against [`BAR.md`](../../../skills/loop-audit/economist/evals/gauntlet/BAR.md), class **E — economic review**, with the shared
critic at [`evals/CRITIC.md`](../../CRITIC.md) and the instrument
at `evals/bar-check.mjs`.

| round | date | artifact | target | critic | verdict | fixes taken | tokens |
|---|---|---|---|---|---|---|---|
| 1 | 2026-09-09 | *held privately — target repo is private; not committed here* | a private project · 30 d, 94 commits, 2 sessions | fresh-context subagent, evals/CRITIC.md | **FAIL** — 14 mechanical PASS but E1 failed: the window holds 94 commits, not 95, so tokens-per-commit was 293k where 296k is right; the mean was printed 2.7 where 4+3+3+3+2+2 ÷ 6 = 2.8; the caps were never named. Every citation the critic sampled (6) verified exactly. | SKILL.md: write the review from one collection and verify it with `bar-check --collector`; show the mean's arithmetic; name every cap including those that do not bind. bar-check gained M10 (caps named) and M11 (headline figures diffed against a fresh collector run) | critic 62.2k |
| 2 | 2026-09-09 | *held privately — target repo is private; not committed here* | the same private project · same window, rebuilt from one collection | fresh-context subagent, evals/CRITIC.md | **PASS** — 14/14 mechanical incl. M10/M11; all 16 criteria PASS; critic independently reproduced tokens/commit, the mean, the budget-table sum (0.4% off billable), per-agent figures, churn counts and both thrash sessions; 6 citations opened, all exact; target repo untouched | none required | critic 63.4k |

## Preamble report

Grading a preamble report against [`BAR-preamble.md`](../../../skills/loop-audit/economist/evals/gauntlet/BAR-preamble.md), class **W — weight report**,
with the same critic and `node evals/bar-check.mjs loop-economist-preamble <artifact>`.

| round | date | artifact | target | critic | verdict | fixes taken | tokens |
|---|---|---|---|---|---|---|---|
| 1 | 2026-09-09 | *held privately — target repo is private; not committed here* | a private project · 54 ticks | fresh-context subagent, evals/CRITIC.md | **FAIL** — S9: the critic traced `scripts/loop.ps1` to `claude -p "/loop"` and found the orchestrator skill is never invoked, so 3 files (~6.7k) attributed to the wake are on a second path; `docs/CICD-AND-ENVIRONMENTS.md` (8k), named under "Follow" in `loop/SKILL.md:8`, was missing entirely; the 90-day projection understated the collector's own figure by 14%. Sum check 0.3%, both provenance rows exact. | collector: follow the driver to the skill it invokes, mark files named only by uninvoked skills unproven and exclude them, widen the read verbs (follow/see/per), stop charging agent definitions to the wake, charge the window on the proven total | critic 54.6k |
| 2 | 2026-09-09 | *held privately — target repo is private; not committed here* | the same private project · same window, rebuilt | fresh-context subagent, evals/CRITIC.md | **PASS** — 11/11 mechanical incl. M11; all 15 criteria PASS; sum check 0.08%; both provenance rows verbatim; the critic independently confirmed the proven/unproven split in both directions (`grep` for orchestrator/INBOX/ORCHESTRATOR-STATE in the invoked path returns none). "FIXES: none required." | none required | critic 64.1k |
