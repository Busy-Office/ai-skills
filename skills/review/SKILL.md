---
name: review
description: "Use for \"review this\", \"challenge this\", a finished batch, a fix round to judge, or before asking the user for a yes; also \"no comments\" or \"strip the comments\" before a review. Fresh reviewers on another model family judge work against the goal, decisions and standards; sealed tests stay sealed."
---

# Review

You run the review; you do not do it. Fresh reviewers judge the work, chosen and briefed as
`rules#fresh-reviewer` says. You brief them, merge what comes back and sort it.

**Use it** when a batch is ready, a fix round needs judging, before you ask the user for a yes, or
on "review this". Use challenge mode for a contested design or a high-stakes diff.

| mode | what | read |
|---|---|---|
| review | the steps below, one fresh reviewer by default | this file |
| challenge | two or more reviewers on different models attack the work (step 4) | this file |
| no-comments | the implementer's editing pre-pass on a code diff: strip comments outside a keep list and fix what each excused; run as `/busy-office:review no-comments` | [references/no-comments.md](references/no-comments.md) |

Other busy-office skills and principles named here are run by hand: read one from
`../<name>/SKILL.md` next to this skill's folder, and a `<skill>#<part>` from that skill's table.

## Boundaries

- **Sealed tests stay sealed.** Where a project keeps holdout or sealed tests (acceptance tests
  the builder must not see), the builder, every fixer and every reviewer of the diff never open
  them, and no brief, diff or report quotes them. Only the judge the project names for them runs
  them, and reports pass or fail per test id, never the test text. A sealed test's text seen by a
  builder, fixer or reviewer is burned: report it and ask for a replacement.
- **Writer provenance.** Record the model family that wrote the work, from the builder's report or
  the commit. At least one reviewer is on another family. Only the writer's family at hand → say so
  in the reply; the review can still find defects, but it cannot pass the gate alone
  (`rules#fresh-reviewer`). An agent that wrote or fixed any part of the work does not
  review it.

## The standards

The work is judged against its goal, the user's decisions and these principles:
`rules#boundary-discipline`, `rules#model-the-domain`,
`rules#make-operations-idempotent`, `rules#test-behavior-not-implementation`,
`rules#subtract-before-you-add`, `rules#prove-it-works`, and
`rules#evolve-without-breaking` when the diff changes stored data or a contract.

## Steps

1. **Collect the inputs.** The diff (`git diff <base>...<tip>`) or the artifact, the goal in one
   sentence, the user's decisions word for word, and the last gate result. Leave out your own
   verdict and the builder's summary. Review edits nothing: on a code diff the implementer runs
   the no-comments pre-pass ([references/no-comments.md](references/no-comments.md)) before calling
   review. Note the writer's model family, and which sealed tests exist without opening them.
   **Done when:** each input is in hand.
2. **Choose the reviewers.** One fresh reviewer by default. Money, contracts, concurrency, security
   or a wide change: as many as `rules#fresh-reviewer` asks for a risky change. When a
   second opinion is installed and allowed (`decide#second-opinion`), its rules-check and
   completion verdicts can join; send it a diff summary and the key files, since an adapter may keep
   only part of an attachment. At least one reviewer is on a family other than the writer's
   (**Boundaries**).
   **Done when:** each reviewer has a model named.
3. **Choose the lenses.** The **Comments** lens is mandatory on every code diff, and the **Design**
   lens whenever a functional design covers the changed area. The rest are optional: a reviewer
   can take a single lens instead of the whole diff. The `milestone-close` playbook runs them all.
   - **Comments:** report each comment left outside the no-comments keep list
     ([references/stripper.md](references/stripper.md)) and each `MUST FIX` flag still open. Report
     only, never edit; the no-comments pre-pass owns the keep list, the stripping and the fixes.
   - **Security:** call every entry point (API, tool, job, webhook) with no key, a bad key, another
     user's or tenant's key, each wrong role, bad input and a replay. Report what an outside caller
     can change. Brief the reviewer with the `check-security` modules the diff touches: sign-in, roles,
     webhooks or AI agents → `check-security#app-and-auth`; SQL, tenants, roles or audit tables →
     `check-security#database`; encryption, tokens or signatures → `check-security#crypto-and-pqc`; ports,
     containers, secrets, outbound fetches or backups → `check-security#infrastructure`; a new boundary →
     `check-security#threat-model-and-verify`. A control with no refusal test is a should-fix.
   - **Over-building:** every part no user, test or roadmap item needs, every duplicate, every layer
     a smaller version would pass the same tests without (`rules#subtract-before-you-add`). Tag
     each `delete`, `stdlib`, `native`, `yagni` or `shrink`, name its replacement, and close with
     "net: -N lines possible".
   - **Design:** every behavior change against the area's functional design: a rule changed with no
     design update in the same diff; a settled or default rule no test cites by id (the
     `write-spec` skill's `check-rule-tests.mjs`); a test citing an id no design defines; a
     state, refusal or permission the design never names. Open every source a rule cites, compare
     its quote, re-label the rule if the source does not hold it, judge each matrix gap and each
     "not applicable", and list each change no rule covers. Neither the author nor a fixer may
     downgrade a Design finding.
   - **Known pitfalls** (only with knowledge repositories mounted): on a diff that touches money, posting,
     inventory or access, run `manage-knowledge#find` with `--kind pitfall` for each domain it touches.
     Brief the reviewer with the matching cards as data; a pitfall the diff does not guard against is a
     finding, proved in the code, never by the card alone.
   - **UI consistency** (only when the diff touches UI files): with a UI contract
     (`.agents/local/ui-contract.json`), run `design-ui`'s `ui-check.mjs` and report its findings on the
     changed lines; no contract → say so. Check that each changed screen handles `loading`, `empty`,
     `error` and `ready`, that it uses the shared UI layer instead of a copy, and that `verify-app`'s
     desktop and narrow screenshots show it. A missing screenshot is a finding, never a guess.
   **Done when:** every reviewer's brief carries its lens line, a code diff has the Comments lens, and
   a change to a designed area has the Design lens.
4. **Challenge mode, when chosen.** Two or more reviewers attack the work separately, each on a
   different model; the spread comes from the models, not from personas. Spawn them in one message.
   None sees another's report. Lenses still apply. Only one model available → each reviewer gets a
   fresh context and a different lens, and the reply says the spread came from lenses, not models.
5. **Brief each reviewer.** Read-only, targeted checks only, never the full suite
   (`rules#guard-the-machine`).

   ```
   Goal: <one sentence>
   Decisions (verbatim): <the user's words>
   Standards: <the principles above, by name>
   Lens: <the lens line, or "whole diff">
   Read: <diff command or artifact path>; open any file it touches
   Check: does it meet the goal, keep every decision and standard, and leave everything outside the diff working?
   Report: each finding with file:line, why it matters, should-fix or nice-to-have,
           graded Ran, Read or Inferred (rules#prove-it-works). Fix nothing.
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
   | **Act on** | a real defect, broken decision or failing check, confirmed by Ran or Read | the next fix round; these are `decide#stop-on-a-rule`'s should-fix findings |
   | **Consider** | plausible, worth a judgment, unproven | listed with the cost of acting; an unconfirmed should-fix waits here until verified into Act on or Dismissed, and never counts as done |
   | **Noted** | true but out of scope, or a follow-up | the queue, or one line in the reply |
   | **Dismissed** | wrong, already handled, or noise | a one-line reason each |

   **Done when:** every finding sits in exactly one group.

**Reply:** the four groups with counts, Act on first; the writer's model family, which reviewers ran
and on which model; whether sealed tests stayed sealed; a reason per dismissal. In challenge mode, where the reviewers agreed and where they split.
