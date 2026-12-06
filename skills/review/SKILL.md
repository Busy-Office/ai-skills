---
name: review
description: "Use for \"review this\", \"challenge this\", \"adversarial review\", a finished batch, a fix round to judge, or before asking the user for a yes. Fresh reviewers judge a diff, plan or report against the goal, decisions and standards. Not for stripping comments alone (use no-comments)."
---

# Review

You run the review; you do not do it. Fresh reviewers judge the work, chosen and briefed as
`principle-fresh-reviewer` says. You brief them, merge what comes back and sort it.

**Use it** when a batch is ready, a fix round needs judging, before you ask the user for a yes, or
on "review this". Use challenge mode for a contested design or a high-stakes diff.

## The standards

The work is judged against its goal, the user's decisions and these principles:
`principle-boundary-discipline`, `principle-model-the-domain`,
`principle-make-operations-idempotent`, `principle-test-behavior-not-implementation`,
`principle-subtract-before-you-add`, `principle-prove-it-works`, and
`principle-evolve-without-breaking` when the diff changes stored data or a contract.

## Steps

1. **Collect the inputs.** The diff (`git diff <base>...<tip>`) or the artifact, the goal in one
   sentence, the user's decisions word for word, and the last gate result. Leave out your own
   verdict and the builder's summary. Review edits nothing: on a code diff the implementer runs
   `busy-office:no-comments` before calling review.
   **Done when:** each input is in hand.
2. **Choose the reviewers.** One fresh reviewer by default. Money, contracts, concurrency, security
   or a wide change: as many as `principle-fresh-reviewer` asks for a risky change. When the `jev`
   skill is installed and allowed, a `jev` verdict (`jev rules-check`, `jev judge completion`) can
   join; send it a diff summary and the key files, since it keeps only part of an attachment.
   **Done when:** each reviewer has a model named.
3. **Choose the lenses.** The **Comments** lens is mandatory on every code diff, and the **Design**
   lens whenever a functional design covers the changed area. The rest are optional: a reviewer
   can take a single lens instead of the whole diff. The `milestone-close` playbook runs them all.
   - **Comments:** report each comment left outside the keep list of `no-comments` and each of its `MUST FIX` flags still open. Report only, never edit;
     `no-comments` owns the keep list, the stripping and the fixes.
   - **Security:** call every entry point (API, tool, job, webhook) with no key, a bad key, another
     user's or tenant's key, each wrong role, bad input and a replay. Report what an outside caller
     can change.
   - **Over-building:** every part no user, test or roadmap item needs, every duplicate, every layer
     a smaller version would pass the same tests without (`principle-subtract-before-you-add`). Tag
     each `delete`, `stdlib`, `native`, `yagni` or `shrink`, name its replacement, and close with
     "net: -N lines possible".
   - **Design:** every behavior change against the area's functional design: a rule changed with no
     design update in the same diff; a settled or default rule no test cites by id (the
     `functional-design` skill's `check-rule-tests.mjs`); a test citing an id no design defines; a
     state, refusal or permission the design never names. Open every source a rule cites, compare
     its quote, re-label the rule if the source does not hold it, judge each matrix gap and each
     "not applicable", and list each change no rule covers. Neither the author nor a fixer may
     downgrade a Design finding.
   **Done when:** every reviewer's brief carries its lens line, a code diff has the Comments lens, and
   a change to a designed area has the Design lens.
4. **Challenge mode, when chosen.** Two or more reviewers attack the work separately, each on a
   different model; the spread comes from the models, not from personas. Spawn them in one message.
   None sees another's report. Lenses still apply. Only one model available → each reviewer gets a
   fresh context and a different lens, and the reply says the spread came from lenses, not models.
5. **Brief each reviewer.** Read-only, targeted checks only, never the full suite
   (`principle-guard-the-machine`).

   ```
   Goal: <one sentence>
   Decisions (verbatim): <the user's words>
   Standards: <the principles above, by name>
   Lens: <the lens line, or "whole diff">
   Read: <diff command or artifact path>; open any file it touches
   Check: does it meet the goal, keep every decision and standard, and leave everything outside the diff working?
   Report: each finding with file:line, why it matters, should-fix or nice-to-have,
           graded Ran, Read or Inferred (principle-prove-it-works). Fix nothing.
   ```

   In challenge mode the Check line becomes: "Find what breaks: a wrong result, a broken decision, a
   missed case, a cheaper design that does the same. Do not approve. If you find nothing, say what
   you tried."
   **Done when:** every reviewer has returned a report.
6. **Merge and sort.** Drop duplicates; a finding two reviewers reached separately goes first. Name
   who raised each one. To you, every reviewer claim is Inferred: run it or open the line before it
   enters Act on. When reviewers disagree, show both sides and your call with its reason; never blend
   them into a milder finding.

   | group | holds | next |
   |---|---|---|
   | **Act on** | a real defect, broken decision or failing check, confirmed by Ran or Read | the next fix round; these are `principle-stop-on-a-rule`'s should-fix findings |
   | **Consider** | plausible, worth a judgment, unproven | listed with the cost of acting; an unconfirmed should-fix waits here until verified into Act on or Dismissed, and never counts as done |
   | **Noted** | true but out of scope, or a follow-up | the queue, or one line in the reply |
   | **Dismissed** | wrong, already handled, or noise | a one-line reason each |

   **Done when:** every finding sits in exactly one group.

**Reply:** the four groups with counts, Act on first; which reviewers ran and on which model; a
reason per dismissal. In challenge mode, where the reviewers agreed and where they split.
