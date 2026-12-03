---
name: sharpen-intent
description: "Use when someone wants a project's intent, purpose, vision, objectives or key focus sharpened or reviewed, says the goals are vague, or a loop needs a north star. Scores the purpose document, traces the backlog to it, drafts a rewrite."
---

# Sharpen intent

Use it to make the document a project is steered by (intent.md, CONTEXT.md, a charter, a vision,
an "## Objective" section) able to settle an argument. `requeue` ranks against it and `loop-doctor`
checks a loop is anchored to it; both are only as good as that document.

Follow `principle-write-nothing-unasked`: the draft lives in the reply and the scratchpad, and is
written to the repository only when asked. Never invent a purpose: where the files do not answer,
the draft carries `TO DECIDE — <question>` in plain sight. A made-up intent is worse than none,
because the loop will obey it.

## Steps

1. **Collect.** Run `node <skill-dir>/scripts/intent.mjs <repo-path> > <scratchpad>/intent.json`
   and read all of it: every purpose claim in each candidate document, each marked outcome,
   output-only, measurable, names-an-audience or hedged; intent-shaped headings inside rules files;
   who references each source; non-goals; last changed; and which open backlog items share
   distinctive words with the main source. No source at all → say so in three lines, then go
   straight to the draft and the questions.
2. **Pick the canonical file** (`references/anatomy.md`). There is exactly one: the one the actor
   loads, so check `referencedBy` for a rules file (`CLAUDE.md`, `LOOPS.md`, the loop's
   `SKILL.md`), not the best prose. A source nothing points at scores `canonicity` 0 and caps the
   verdict. Two sources disagree → name it as a finding, and settle it in the draft or a question.
3. **Score** (`references/scorecard.md`). Six dimensions 0–5, each with a one-line reason citing a
   statement or a number, written before the digit. The mean gives the verdict (`steering · usable
   · decorative · absent`); then apply the caps.
4. **Read the untraced items.** Items that share no words with the stated purpose are the sharpest
   evidence. Say which each is: off-purpose (→ `requeue`), the intent is out of date (→ the draft
   needs a sentence), or the wording differs but the purpose matches (→ let it go). Never propose
   deleting an item on term overlap alone.
5. **Draft** (`references/anatomy.md`), in this order: for whom, the change, the bet, the measure
   and horizon, the falsifier, the non-goals; then at most three objectives; then exactly one key
   focus and what it waits until. Build each sentence from the sources or the code; mark the rest
   `TO DECIDE`. Turn each output-only statement into the outcome it serves ("ship the export API" →
   "an analyst answers a new question without asking an engineer"). Replace each hedge word with
   the claim it stood in for.
6. **Ask what is left** (`references/interview.md`): one round, at most five questions, each with
   options, in one message, after the draft. Do not ask what the repository answers.
7. **Write the report** (`references/report-template.md`), then a terminal summary of 8 lines or
   fewer.
8. **When asked to apply,** write the draft to the named path, and also add the one line in the
   rules file that points at it, so an actor loads it: one commit. Then offer `requeue`: the queue's order was
   decided against the old intent.

## Judgement calls

- **An intent nothing loads is not an intent.** Canonicity outranks prose quality every time.
- **Outputs cannot rank.** If every statement is a thing to build, every backlog item matches
  equally, which is why the queue feels arbitrary. One honest outcome sentence is worth more than
  the rest of the document.
- **A non-goal that costs nothing is not a non-goal.** "We are not building a spaceship" excludes
  nothing. Push for the tempting one: the thing a reasonable person on the team keeps proposing.
- **Three objectives, one focus.** Four objectives defer the ranking to whoever reads the list. If
  the user insists on more, record it as a finding rather than arguing.
- **Ambition is not a defect.** Sharpen how a claim is stated, never how big it is. The measure and
  the falsifier are the discipline; the size of the bet is theirs.
- **Say when it is already good.** "This steers; two items don't trace and one of them is right" is
  a complete answer.

## Files

- `scripts/intent.mjs`: the purpose-claim collector and traceability pass; `--self-test`.
- `references/anatomy.md`: the six parts, outcome versus output, the falsifier, what does not
  belong.
- `references/scorecard.md`: the six dimensions, anchors, verdict and caps.
- `references/interview.md`: the five questions and the rules for asking.
- `references/report-template.md`: the review and the draft.
- `evals/`: the prompts, and `gauntlet/BAR.md`, the bar a blind critic grades the drafts against.

Hand-offs: `busy-office-mode`'s `references/loop-family.md`.

**Reply:** `references/report-template.md`, exactly: where purpose is stated, the canonical call,
the score, the traceability table, the draft, the questions with what each blocks, do-next (5 or
fewer), and the footer receipt.
