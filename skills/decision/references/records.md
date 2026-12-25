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

At most 15 lines, numbered in the folder the repository keeps them in:

```
# <number>. <the decision, as a statement>
Status: proposed | accepted | superseded by <number>
Context: <the forces, two or three lines>
Decision: <what we do, one or two lines>
Consequences: <what gets easier, what gets harder>
Evidence: <links or file:line, each graded>
```

An accepted record is never rewritten: change only its status line and name what supersedes it
(`write-docs`). Its `decisions.tsv` row points to it.
