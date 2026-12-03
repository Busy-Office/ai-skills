# The "How I work" section

The section `automate-me` drafts for `~/.claude/CLAUDE.md`. Keep it under about 40 lines.

Only one block is a default: the self-check. Every other line is a proposal, and goes in only when
the evidence supports it: seen in two or more sources (feedback memories, sessions, decision-log
corrections, lessons from `retro`), or picked by the user in step 4. Leave out a block the evidence
does not support. The candidate blocks below show the kind of rule that often qualifies; they are
not a template to copy.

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

## Candidate blocks, proposed only on evidence

**Keep working while a question is open**, when sessions show the user unblocking idle turns:

- Ask without waiting: a question goes where I will see it, and you carry on with everything that
  does not depend on it.
- Never end a turn idle while an independent next item is ready.
- Try a read, test or build command once before handing it to me; if denied, give me the exact
  command.

**Noise filter**, when corrections of kind `noise`, `false-alarm` or `unproven` recur:

- Say a thing only if it is needed, graded, current and confirmed.
- Report an alarm only once it is reproduced or confirmed by a second source.
- Split a question that holds several independent choices.
- Anything over two lines: one line first, the detail under it.

**Decision log**, when the user keeps one or picks it in step 4. These rules keep the log fed:

- Predict first, except for an Always-ask kind. Before you form a recommendation for a decision you
  will put to me, spawn a fresh, cheap agent and give it only: the kind, the question, the options,
  this section, and my past answers for that kind (`grep -iE '"kind": ?"<kind>"'
  ~/.claude/decision-log.jsonl | grep -E '"type": ?"decision"' | tail -20`). Append its answer as a
  prediction line. Then form your recommendation and ask.
- After I answer, append the decision line; if I later overturn a settled decision, append a
  reversal; when I correct you, append the correction with its kind. The fields and kinds are in
  `automate-me`'s `references/decision-log.md`. The log stays on this machine: never commit,
  publish or send it.
- Settle and report afterwards: <kinds, or "none yet">
- Always ask: land-shared-branch, protected-file, irreversible, <other kinds the user reserves>

## Writing it

- Only what the user does not get by default. "Communicate clearly" is not a rule; "Short
  paragraphs, no headings in replies under ten lines" is.
- Generic names: "the user" in a skill, "me" / "I" in the user's own file. No project names, no
  paths into one repository, no colleagues.
- Point at a skill or document the user relies on by name; do not paste its contents.
- If the global file already has a section like this, edit it in place: keep what the user has not
  contradicted, revise what has new evidence, add only what is new.
- The settled and reserved lists are the only state the decision rules carry. Propose changes to
  them; never move a kind on your own.
