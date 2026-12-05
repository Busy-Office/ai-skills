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

**Keep working while a question is open**, when sessions show the user nudging idle turns:

- Ask without waiting: put the question where I will see it and carry on with everything that does
  not depend on it.
- Never end a turn idle while an independent next item is ready.
- Try a read, test or build command once before handing it to me; if denied, give me the exact
  command.

**Noise filter**, when `noise`, `false-alarm` or `unproven` corrections recur:

- Say a thing only if it is needed, graded, current and confirmed.
- Report an alarm only once it is reproduced or confirmed by a second source.
- Split a question that holds several independent choices.
- Anything over two lines: one line first, the detail under it.

**How I decide**, when the refused questions show the same move on two or more days. One line per
move, each a check the agent runs before a question reaches the user, and only moves no skill
already holds (`principle-decide-at-the-right-level`, `principle-standard-first`):

- <a move, e.g. "General first; the specific case later, behind a setting.">
- <the target, e.g. "5 questions a day or fewer; 10% or less refused.">

**Decision log**, when the user keeps one or picks it in the questions step. These lines keep the
log fed; the when-to-ask rule itself stays in `principle-decide-at-the-right-level`:

- Predict first, except for an Always-ask kind. Before forming a recommendation for a decision you
  might put to me, spawn a fresh, cheap agent with only: the kind, the question, the options, this
  section, and my past answers for that kind (`grep -iE '"kind": ?"<kind>"'
  ~/.claude/decision-log.jsonl | grep -E '"type": ?"decision"' | tail -20`). Append its answer as
  a prediction line, then form your recommendation.
- Decide where to take it by `principle-decide-at-the-right-level`.
- After I answer, or after you settle and report, append the decision line; if I overturn a settled
  one, append a reversal; when I correct you, append the correction with its kind. Fields and kinds:
  `automate-me`'s `references/decision-log.md`. The log stays on this machine: never commit,
  publish or send it.
- Settle and report afterwards: <kinds, or "none yet">
- Always ask: land-shared-branch, protected-file, irreversible, widen-access, <kinds I reserve>

## Writing it

- Only what the user would not get by default. "Communicate clearly" is not a rule; "Short
  paragraphs, no headings in replies under ten lines" is.
- "Me" and "I" in the user's own file. No project names, colleagues or repository paths.
- Name a skill or document the user relies on; do not paste it.
- On an update, edit the existing section in place: keep what the user has not contradicted,
  revise what has new evidence, add only what is new.
- The settled and reserved lists are the only state the decision rules hold. Propose changes to
  them; never move a kind yourself.
