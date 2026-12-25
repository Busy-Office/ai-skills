# Decision records

Detail for the `decision` skill. Two records, one fact each: `decisions.tsv` lists every decision;
a decision record explains the few that are costly to reverse. The user's own answer log, if they
keep one, is `automate-me`'s and is separate.

## decisions.tsv

One append-only file per repository, at the path its rules name (for example
`docs/decisions.tsv`). Tab-separated, one header line, one row per decision:

| column | holds |
|---|---|
| `date` | `YYYY-MM-DD` |
| `id` | `D-<n>`, the next number; never reused |
| `scope` | `global` (true for every project) or `local` (this repository only) |
| `kind` | `technical`, `domain`, `process` or `reserved` |
| `decision` | what was decided, one line |
| `owner` | who decided: the user, the coordinator, a reviewer, a panel, the working agent |
| `method` | `verify`, `standard`, `record`, `panel`, `owner`, `ask` or `standing-yes` |
| `evidence` | the command, file:line, quote or link that settled it, graded Ran, Read or Inferred |
| `supersedes` | the `id` it replaces, or empty |
| `adr` | the decision record's path, or empty |

- Never edit or delete a row. A reversal is a new row naming the old `id` in `supersedes`.
- No tab or line break inside a field.
- Read it before asking: a row that already settles the question is method `record`.

## A decision record

Only for a decision someone would later undo without knowing why: a contract, stored data, a
dependency, an architecture choice, a reserved kind. Everything else is one row in the file above.

About 25 to 40 lines, numbered in the folder the repository keeps them in:

```
# <number>. <the decision, as a statement>
Status: proposed | accepted | superseded by <number>
Date: YYYY-MM-DD    Row: D-<n>

## Problem
<the forces and the constraint that made a choice necessary, a few lines>

## Decision
<what we do, and the evidence that settled it, each item graded>

## Rejected options
- <option>: <why not, one line each>

## How to undo
<what reversing it would take: the data, callers or contracts it touches, and the cost>
```

Keep it short enough to read in a minute; detail lives in the code, the tests and the `decisions.tsv`
row.

**When it changes.** An accepted record is never rewritten. Replaced by a newer decision → change
only its status line to `superseded by <number>` and name the new record (`write-docs`). Obsolete,
with nothing left that depends on it (the code, data or contract is gone) → delete the file; git
history is the archive, and a new `decisions.tsv` row records the deletion. Its `decisions.tsv` row
points to it while it exists.
