---
name: calibrate-skills
description: "Use to review a whole skill library: \"calibrate the skills\", \"which skills are unused\", \"do these skills overlap\", before releasing the library, or after five accepted retro edits. Measures usage, description length, trigger collisions and duplicate rules, then proposes one verdict per skill. Not for writing or fixing one skill."
---

# Calibrate skills

Measures a skill library as a whole and proposes one verdict per skill. It never edits a skill;
every verdict waits for the user's yes.

## Steps

1. **Measure** each input as a number or a shown example, graded (`principle-prove-it-works`).
   **Done when:** every skill has every input.

   | input | how |
   |---|---|
   | **uses** | this project's transcripts only: `~/.claude/projects/<project path, every non-alphanumeric character replaced by ->/`. Count Skill calls and slash commands (below); report uses and sessions |
   | **description length** | words and characters per description, and the total. The skill listing has a budget; long descriptions push others out |
   | **trigger collisions** | a few should-fire and should-not-fire prompts per skill, kept with its evals. Run each in a fresh headless session from a scratch directory; note which skill fires first. Two firing, or the wrong one, is a collision |
   | **load cost** | what the library adds to every session's start (`loop-economist`, its preamble step) |
   | **duplicate rules** | the same rule in two skills, found as `loop-doctor` finds redundant rules; quote both |
   | **layer fit** | against the library's index (the router's skills table, or the project's own): one layer, the right one |
   | **churn** | commits or `retro` proposals touching it: `git log --oneline -- <skills dir>/<name>` |
   | **stale lessons** | checks and rules an earlier `retro` added that never fired since; propose pruning them |

   ```bash
   grep -rohE '"name":"Skill","input":\{"skill":"[^"]+"|<command-name>/[^<]+' <dir> | sort | uniq -c | sort -rn   # uses, subagents included
   find <dir> -maxdepth 1 -name '*.jsonl' | wc -l   # sessions: top-level transcripts only
   ```

2. **Judge.** One verdict per skill, with its proof. **Done when:** every skill has both.

   | verdict | proof |
   |---|---|
   | **keep** | used, no collision, no duplicate |
   | **tighten description** | its length, or the prompts that fire it wrongly |
   | **move layer** | the index row it sits in and the one it belongs in |
   | **merge into X** | both copies quoted, or the prompts that fire both |
   | **split** | two unrelated trigger sets in one description, both used |
   | **delete** | "0 uses in N sessions", and nothing names it |

3. **Propose.** Pick at most five changes for this round (`principle-stop-on-a-rule`); the rest
   wait. Ask about each merge, split and delete on its own (`principle-decide-at-the-right-level`).
   A merge removes the old skill and repoints every mention in the same change
   (`principle-subtract-before-you-add`). **Done when:** each change has its exact edit and a yes/no.
4. **Baseline.** Run the library's checks and trigger prompts now, so whoever applies a yes reruns
   them after and compares. A trigger that moves is a finding: name the prompt and both skills.
   **Done when:** the results are in the reply.

Measure only the user's own library; never read another project's transcripts. Trigger prompts
never run inside the project, so they add no transcripts to the count.

**Reply:** a table of skill · uses (in N sessions) · description words · collisions · verdict ·
proof; then the baseline check results; then up to five proposed changes, one yes/no question each;
then the verdicts left for a later round.
