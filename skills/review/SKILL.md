---
name: review
description: "Use for \"review this\", \"challenge this\", \"adversarial review\", a batch ready for review, a fix round to judge, or before asking the user for a yes. Fresh reviewers on other models judge a diff, plan or report against the goal, decisions and standards; findings come back as Act on, Consider, Noted, Dismissed."
---

# Review

**Use it** when a batch is ready for review, a fix round needs judging, before you ask the user for a
yes, or on "review this". Use challenge mode for a contested design or a high-stakes diff.

The builder never reviews its own work (`principle-fresh-reviewer`). You brief the reviewers, merge
what they find and triage it.

## The standards

Reviewers judge the work against the goal, the user's decisions and these principles:

- `principle-boundary-discipline`
- `principle-model-the-domain`
- `principle-make-operations-idempotent`
- `principle-test-behavior-not-implementation`
- `principle-subtract-before-you-add`
- `principle-prove-it-works`

## Steps

1. **Gather the inputs.** The diff (`git diff <base>...<tip>`) or the artifact. The goal in one
   sentence. The user's decisions, verbatim. The gate's last result. Do not pass on your conclusion
   or the builder's summary.
2. **Pick the reviewers.**
   - Default: one reviewer on another model than the builder. If none is available, a fresh context.
   - Money, contracts, concurrency, security or a wide change: two reviewers, on different models.
   - Optional, when installed and allowed: a `jev` verdict (`jev rules-check` or
     `jev judge completion`). Attach a summary of the diff and the files that matter, not the whole
     diff; the `jev` skill says how much of an attachment it keeps. An outside-model reviewer may
     also take the same brief, read-only.
3. **Pick the lenses.** The **Comments** lens runs on every code diff. Any other lens is optional: a
   reviewer may take one instead of the whole diff, with the lens line in its brief. The
   `milestone-close` playbook runs every lens.
   - **Security:** try every entry point (API, MCP tool, job, webhook) with no key, a bad key,
     another user's or tenant's key, each wrong role, bad input and a replay. Say what an outside
     caller can change.
   - **Over-building:** each part with no user, test or roadmap item; each duplicate; each layer a
     smaller version would pass the same tests without (`principle-subtract-before-you-add`). Tag
     each finding `delete`, `stdlib`, `native`, `yagni` or `shrink` with what replaces it, and end
     with "net: -N lines possible".
   - **Design:** each behavior change against the area's functional design: a changed rule with no
     design update in the same diff, a settled or default rule with no test citing its id
     (`functional-design`'s `check-rule-tests.mjs`), a test citing an id no design defines, a state,
     refusal or permission the design does not name.
   - **Comments:** before the other reviewers, a fresh agent runs the `no-comments` stripper brief
     ([`../no-comments/references/stripper.md`](../no-comments/references/stripper.md)) over the
     diff. A comment outside its keep list is a finding. The `no-comments` skill holds the keep list
     and how to fix each flag.
4. **Challenge mode.** Two or more reviewers, each on a different model, attack the work
   independently. The diversity comes from the models, not from assigned personas. Spawn them in one
   message; none sees another's report. Lenses still apply.
5. **Brief each reviewer.** Read-only. Targeted checks only, never the full suite
   (`principle-guard-the-machine`).

   ```
   Goal: <one sentence>
   Decisions (verbatim): <the user's words>
   Standards: <the principles listed above, by name>
   Read: <the diff command or the artifact path>; open any file it touches
   Check: does it reach the goal, honor every decision and standard, and break nothing beyond the diff?
   Report: each finding with file:line, why it matters, should-fix or nice-to-have,
           graded Ran, Read or Inferred (principle-prove-it-works). Fix nothing.
   ```

   In challenge mode, replace the Check line: "Find what breaks: a wrong result, a broken decision,
   a case it misses, a cheaper design that does the same. Do not approve. If you find nothing, say
   what you tried."
6. **Merge and triage.** Remove duplicates. A finding two reviewers raised independently ranks
   first. Name the reviewers behind each finding. A reviewer's claim is Inferred to you: run it or
   open the line before it goes in Act on. Where reviewers disagree, list both positions with your
   call and its reason. Never average them into a softer finding.

   | group | what goes there | then |
   |---|---|---|
   | **Act on** | a real defect, a broken decision, a failing check, confirmed (Ran or Read) | the next fix round; these are the should-fix findings of `principle-stop-on-a-rule` |
   | **Consider** | plausible and worth a judgment, not proven | listed with the cost of acting; an unconfirmed should-fix stays here until you verify it into Act on or Dismissed, and never counts as done |
   | **Noted** | true but out of scope, or a follow-up | the queue, or a line in the reply |
   | **Dismissed** | wrong, already handled, or noise | one-line reason each |

**Reply:** the four groups with their counts, Act on first; which reviewers ran, on which model; the
reason for each dismissal. In challenge mode, also where the reviewers agreed and where they split.
