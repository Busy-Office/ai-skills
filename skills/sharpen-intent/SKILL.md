---
name: sharpen-intent
description: "Use when someone wants a project's intent, purpose, vision, objectives or key focus sharpened or reviewed, says the goals are vague, or a loop needs a north star. Scores the purpose document, checks the backlog traces to it, drafts a rewrite. Not for reordering the backlog (use requeue)."
disable-model-invocation: true
---

# Sharpen intent

**Make the document a project steers by (an intent file, a charter, a vision, an "Objective"
section) able to settle an argument.** `requeue` ranks against it and `loop-doctor` checks a loop
is anchored to it; both are only as good as it is.

Follow `principle-write-nothing-unasked`: the draft lives in the reply and the scratchpad until
the user asks for it to be written. Never invent a purpose. Where the files do not answer, the
draft says `TO DECIDE — <question>` in plain sight. A made-up intent is worse than none, because
the loop will obey it.

## Steps

1. **Collect.** Run `node <skill-dir>/scripts/intent.mjs <repo-path> > <scratchpad>/intent.json`
   and read all of it: purpose claims and their marks, who references each source, non-goals,
   and which open backlog items share words with the main source. No source at all: say so in
   three lines and go to step 5.
   **Done when:** you have read the whole output.
2. **Pick the one canonical file** (`references/anatomy.md`). It is the file the actor loads, not
   the best prose: check `referencedBy` for a rules file. A source nothing points at scores
   canonicity 0. If two sources disagree, that is a finding; settle it in the draft or a question.
   **Done when:** one file is named canonical, or "undecided" with the reason.
3. **Score** (`references/scorecard.md`): six dimensions, 0 to 5, each with a one-line reason that
   cites a statement or a number, written before the digit. The mean gives the verdict; then
   apply the caps.
   **Done when:** six reasoned scores, a verdict and any cap.
4. **Read the untraced items.** Items that share no words with the purpose are the sharpest
   evidence. Mark each one: off-purpose (send to `requeue`), intent out of date (the draft needs a
   sentence), or wording only (let it go). Never propose deleting an item on word overlap alone.
   **Done when:** every untraced item has one reading.
5. **Draft** (`references/anatomy.md`) in this order: for whom, the change, the bet, the measure
   and horizon, the falsifier, the non-goals; then at most three objectives; then exactly one key
   focus and what it waits until. Build each sentence from the sources or the code; mark the rest
   `TO DECIDE`. Turn each output into the outcome it serves ("ship the export API" becomes "an
   analyst answers a new question without asking an engineer"). Replace each hedge word with the
   claim it avoided.
   **Done when:** every sentence traces to a source or is a `TO DECIDE` line.
6. **Ask what is left** (`references/interview.md`): one round, after the draft, at most five
   questions, each with options. Do not ask what the repository answers.
   **Done when:** each question names what it blocks.
7. **Write the report** (`references/report-template.md`) and a terminal summary of eight lines or
   fewer.
   **Done when:** every template section is filled.
8. **When asked to apply,** write the draft to the named path and add the line in the rules file
   that points at it, in one commit, so an actor loads it. Then offer `requeue`: the queue was
   ordered against the old intent.
   **Done when:** the draft is in place and a rules file names it.

## Judgment calls

- **An intent nothing loads is not an intent.** Being loaded outranks prose quality every time.
- **Outputs cannot rank.** If every statement is a thing to build, every item matches equally.
  One honest outcome sentence beats the rest of the page.
- **A free non-goal is not a non-goal.** Push for the tempting one: the thing a reasonable
  teammate keeps proposing.
- **Three objectives, one focus.** Four hand the ranking to whoever reads the list. If the user
  insists on more, record it as a finding; do not argue.
- **Ambition is not a defect.** Sharpen how a claim is stated, never how big it is. The measure and
  the falsifier are the discipline; the size of the bet is theirs.
- **Say when it is already good.** "This steers; two items don't trace and one of them is right"
  is a complete answer.

## Files

- `scripts/intent.mjs`: collects purpose claims and traces the backlog; `--self-test`.
- `references/anatomy.md`: the six parts, outcome versus output, the falsifier, what stays out.
- `references/scorecard.md`: the six dimensions, anchors, verdict and caps.
- `references/interview.md`: the five questions and how to ask them.
- `references/report-template.md`: the review and the draft.
- `evals/`: prompts, and `gauntlet/BAR.md`, the bar a blind critic grades against.

**Reply:** the report in `references/report-template.md`, exactly: where purpose is stated, the
canonical call, the score, the traceability table, the draft, the questions with what each
blocks, do next (five or fewer), and the closing receipt.
