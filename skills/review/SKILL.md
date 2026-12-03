---
name: review
description: "Has one or more fresh reviewers, on another model where possible, read a diff, plan or report against the goal and the owner's decisions, and returns findings grouped Act on, Consider, Noted, Dismissed. Use when a batch is ready for review, a fix round needs judging, before asking the owner for a yes, or for \"review this\". Challenge mode (\"challenge this\", \"adversarial review\") sets reviewers on different models against a contested design or a high-stakes diff. Optional Jev or outside-model reviewer."
---

# Review

The builder never reviews its own work (`principle-fresh-reviewer`). You brief the reviewers, merge
what they find, and triage it.

## Steps

1. **Gather the inputs:** the diff (`git diff <base>...<tip>`) or the artifact, the goal in one
   sentence, the owner's decisions verbatim, the gate's last result. Not your conclusion, not the
   builder's summary.
2. **Pick the reviewers.**
   - Default: one, on another model than the builder; otherwise a fresh context.
   - Money, contracts, concurrency, security, or more than about 300 changed lines: two, on
     different models.
   - Optional, when installed and allowed: a `jev` verdict (`jev rules-check` or
     `jev judge completion`) with a summary of the diff and the files that matter attached, not the
     whole diff: Jev keeps only the first 8,000 characters. And an outside-model
     reviewer, read-only, handed the same brief.
   - **Lenses.** A reviewer may take one lens instead of the whole diff; add the lens line to its
     brief. **Security:** every entry point (API, MCP tool, job, webhook) tried with no key, a bad
     key, another user's or tenant's key, each wrong role, bad input and a replay; what an outside
     caller can change. **Over-building:** each part with no user, test or roadmap item, each
     duplicate, each layer a smaller version would pass the same tests without
     (`principle-subtract-before-you-add`). **Comments:** run `busy-office:no-comments` before the reviewers; a comment
     left outside its keep list is a finding. The `milestone-close` playbook runs every lens.
   - **Challenge mode.** For a contested design or a high-stakes diff: two or more reviewers, each on
     a different model, attack it independently. The diversity comes from the models, not from
     assigned personas. Spawn them in one message; none sees another's report. Lenses still apply.
3. **Brief each reviewer.** Read-only; targeted checks only, never the full suite
   (`principle-guard-the-machine`).

   ```
   Goal: <one sentence>
   Decisions (verbatim): <the owner's words>
   Read: <the diff command or the artifact path>; open any file it touches
   Check: does it reach the goal, honour every decision, and break nothing beyond the diff?
   Report: each finding with file:line, why it matters, should-fix or nice-to-have,
           graded Ran, Read or Inferred (principle-prove-it-works). Fix nothing.
   ```

   In challenge mode, replace the Check line: "Find what breaks: a wrong result, a broken decision,
   a case it misses, a cheaper design that does the same. Do not approve; if you find nothing,
   say what you tried."

4. **Merge and triage.** Remove duplicates across reviewers; a finding two reviewers raised
   independently ranks first. Re-check a finding before it goes in Act on: a reviewer's claim is
   Inferred to you until you run it or open the line. Name the reviewers that raised each finding.
   Where reviewers disagree, list both positions with your call and its reason; never average them
   into a softer finding.

   | group | what goes there | then |
   |---|---|---|
   | **Act on** | a real defect, a broken decision, a failing check, confirmed (Ran or Read) | the next fix round; these are `improve-until-done`'s should-fix findings |
   | **Consider** | plausible and worth a judgement, not proven | listed with the cost of acting; an unconfirmed should-fix stays open here until you verify it into Act on or Dismissed, and never counts as done |
   | **Noted** | true but out of scope, or a follow-up | the queue, or a line in the reply |
   | **Dismissed** | wrong, already handled, or noise | one-line reason each |

**Reply:** the four groups with their counts, Act on first; which reviewers ran, on which model; the
reasons for each dismissal. In challenge mode, also where the reviewers agreed and where they split.
