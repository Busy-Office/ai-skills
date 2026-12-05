# What is shown before writing

What automate-me shows the user at its draft step, before anything is written. Prose outside tables and
code: **≤ 300 words**.

````markdown
# How I work — <first draft | update>

<≤ 50 words: how many rules and settled kinds are proposed, each seen at least twice, and that
nothing is written yet.>

## Signals

| signal | source | verdict |
|---|---|---|
| <a preference> | `<memory>.md:<line>` in <2 or more> projects | kept |
| <a preference> | <2 or more> sessions (`<id>`, `<id>`) | kept |
| <a preference> | 1 session (`<id>`) | dropped |
| <a repository's command> | `<memory>.md:<line>` | repository |
| <how far to trust a judge or a suite> | `<memory>.md:<line>` | calibration |

## Decision log

| kind | status from decisions.mjs | proposal |
|---|---|---|
| <kind> | may-settle, <counts> | settle and report afterwards, in this repository's own skill |
| <kind> | may-settle, prediction never differed | held back: tripwire |
| <kind> | reserved | never moves |

## How the user decides

<questions per day> a day over <N> days; <P>% met with the user's own words, a skip or a denial
(`asks.mjs`).

| move | what the user checks | seen | before asking, the agent should |
|---|---|---|---|
| <asked for the evidence> | <is there a standard> | <n> times on <d> days | <open the source first> |
| <a move seen on one day> | | 1 day | dropped |

## Repository rules (not written)

- <the rule> — from `<memory>.md:<line>`; it belongs in that repository's instructions.

## To decide

1. <question>
   - <option> (Recommended)
   - <option>
   - <option>

## Draft

```diff
--- a/CLAUDE.md
+++ b/CLAUDE.md
@@ … @@
+## How I work
+
+- <a rule the user said at least twice>
```

---
*Read N files, ran decisions.mjs · CLAUDE.md not written.*
````

- **Signals**: one row each, with source and verdict: kept, dropped (one session), contradicted,
  repository, calibration.
- **How the user decides**: the two numbers from `scripts/asks.mjs`, then one row per move with its
  count; a move seen on one day is dropped. No question tool in the transcripts: one line saying so.
- **Decision log**: each kind's status exactly as `scripts/decisions.mjs` printed it. No log yet:
  one line saying so.
- **To decide**: at most two questions, three to five options, one marked (Recommended).
- **Draft**: a unified diff against the current `~/.claude/CLAUDE.md`, naming no project, person
  or repository path.
- **Receipt**: what was read, that `decisions.mjs` ran, and that `CLAUDE.md` was not written.
