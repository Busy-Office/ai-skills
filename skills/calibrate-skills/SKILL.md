---
name: calibrate-skills
description: "Use to review a skill library as a whole (this plugin or a project's .agents/skills): \"calibrate the skills\", \"which skills are unused\", \"do these overlap\", before a plugin minor release, or after five accepted retro edits. One measured verdict per skill: keep, tighten, move, merge, split or delete."
---

# Calibrate skills

Reviews a skill library as a whole, from measurements, and gives one verdict per skill. Runs on
request, before a plugin minor release, or after five accepted `retro` edits.

## Measure

Each input is a number or a shown example, graded (`principle-prove-it-works`).

| input | how |
|---|---|
| **usage per skill** | this project's transcripts only (`~/.claude/projects/<project path with every non-alphanumeric character replaced by ->/*.jsonl`). Count Skill-tool calls and slash commands (the command below). Report uses and the session count |
| **description length** | words and characters per description, and the library's total. The skill listing has a budget: long descriptions push others out of it |
| **trigger collisions** | per skill, a few should-fire and should-not-fire prompts, kept beside its evals. Run each in a fresh headless session and record which skill fires first. A prompt that fires two skills, or the wrong one, is a collision |
| **load cost** | what the library adds to every session's start (`loop-economist`, its preamble step) |
| **duplicate rules** | the same rule in two skills, found as `loop-doctor` finds redundant rules; show both copies |
| **layer fit** | each skill against the router's index (`busy-office-mode`'s Skills table, or the project's own index): in one layer, and the right one |
| **churn** | how often `retro` proposals or commits edit each skill (`git log --oneline -- skills/<name>`) |
| **stale lessons** | checks and rules an earlier `retro` added that have not fired since; prune them |

```bash
grep -rohE '"name":"Skill","input":\{"skill":"[^"]+"|<command-name>/[^<]+' <dir> | sort | uniq -c | sort -rn   # uses, subagents included
find <dir> -maxdepth 1 -name '*.jsonl' | wc -l   # sessions: top-level transcripts only
```

## Verdicts

One per skill, each with its proof:

| verdict | proof it needs |
|---|---|
| **keep** | used, no collision, no duplicate |
| **tighten description** | the length, or the prompts that fire it wrongly |
| **move layer** | the index row it sits in and the one it belongs to |
| **merge into X** | both copies shown, or "these prompts fire both" |
| **split** | two unrelated trigger sets in one description, both used |
| **delete** | "0 uses in N sessions", and nothing names it |

## Rules

- **At most 5 changes per round** (`principle-stop-on-a-rule`). The rest wait in the reply.
- **It proposes; it never applies.** Every verdict waits for the user's yes, bundled into the next
  release question, as `retro`'s proposals do. Merge, split and delete are named one by one
  (`principle-decide-at-the-right-level`).
- **Trigger prompts run from a scratch directory,** never the project, so they add no transcripts
  to the usage count.
- **Before and after every change,** run the library's checks (for this plugin, `AGENTS.md`'s Checks)
  and the trigger prompts. A trigger that moves is a finding: name the prompt and both skills.
- A merge removes the old skill in the same change and repoints every mention of it
  (`principle-subtract-before-you-add`).
- Measure the user's own library only. Never read another project's transcripts.

## Reply

A table: skill · uses (in N sessions) · description words · collisions · verdict · proof. Then the
changes made this round with their check results before and after, then the verdicts waiting for a
yes, one question each.
