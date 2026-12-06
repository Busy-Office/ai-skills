# The "How I work" section

What `automate-me` drafts for `~/.claude/CLAUDE.md`. About 40 lines at most: the file loads in every session, so a line that a skill or a check
can hold does not go here, and an update leaves the section no longer than it found it unless the
user asks for more.

The self-check is the only default block. Every other line is a proposal that goes in only on
evidence: two or more sources (feedback memories, sessions, decision-log corrections, retro
lessons), or the user's pick in the questions step. Leave out any block the evidence does not
support. The candidates below show rules that often qualify; they are not a template.

```markdown
## How I work

<!-- from evidence: each line seen in 2+ sources, each one operational -->
- <response style, e.g. "Lead with the answer. Tables when comparing options.">
- <autonomy, e.g. "Fix lint and test failures without asking; ask before deleting data.">
- <verification, e.g. "Done means the test ran and its output is shown.">

### Before a recommendation, plan or "done" claim (not plain answers)

Grade every fact it rests on: **Ran** (a tool printed it), **Read** (`file:line`) or **Inferred**,
with a confidence. Never decide on an Inferred fact; run or read it first.
```

## Candidate blocks, only on evidence

Each block goes in only when its evidence is there; the line under it is an example of the shape,
to be rewritten in the user's own words from what the sources show.

**Keep working while a question is open**, when sessions show the user nudging idle turns:

- <e.g. "Ask without waiting; carry on with everything that does not depend on the answer.">

**Noise filter**, when `noise`, `false-alarm` or `unproven` corrections recur:

- <e.g. "Report an alarm only once it is reproduced.">

**Decision log**, when the user keeps one or picks it in the questions step. When to ask stays in
`principle-decide-at-the-right-level`; fields and kinds are in `references/decision-log.md`:

- <e.g. "Append each decision I answer to the log, naming its repository; the log never leaves
  this machine.">

## Writing it

- Only what the user would not get by default. "Communicate clearly" is not a rule; "Short
  paragraphs, no headings in replies under ten lines" is.
- "Me" and "I" in the user's own file. No project names, colleagues or repository paths.
- Name a skill or document the user relies on; do not paste it.
- On an update, edit the existing section in place: keep what the user has not contradicted,
  revise what has new evidence, add only what is new.
- The reserved list is the only state the decision rules here hold. Settled kinds belong to a
  repository and live in its own skill. Propose changes to either; never move a kind yourself.
