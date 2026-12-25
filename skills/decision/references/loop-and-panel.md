# The loop and the blind panel

Detail for `decision#decide-at-the-right-level`. The rule itself is in
[decide-at-the-right-level.md](decide-at-the-right-level.md).

## Not justified yet → loop, do not ask

One round:

- **Predict.** A fresh, cheap agent predicts the user's answer from their past answers for that
  kind of decision, where the user keeps a decision log (their rules say where). Form your own
  recommendation only after it.
- **Grill.** Split the question into the smaller questions it rests on (the `grill` playbook, with
  you answering). Most turn out to be facts: verify them.
- **Find support.** For what is left, open a source and quote it (`principles-control#standard-first`), or
  the repository's own decision records. A cheap second opinion (`second-opinion`, if installed) or a stronger
  model checks your reading.
- **Verify again and decide.** Justified now, with the prediction or the second opinion agreeing
  → confirm. A second opinion that disagrees or is unsure is not a reason to ask: it names what
  the next round must find.

Stop under `decision#stop-on-a-rule`; here a round that opened no new source and changed nothing
is a plateau. Whatever is still undecided goes to the user in one ask, with the
rounds' evidence.

## A consequential design or domain question

A consequential design or domain question (money, posting, closing, access) goes to a blind
panel before it reaches the user:

- **Blind panel first.** Two fresh reviewers on different model families, one as a domain auditor,
  one as a practitioner or consultant. Each gets the facts and the code, never your proposed answer,
  and neither sees the other's until both are in (`principles-verify#fresh-reviewer`). No second family to
  hand → there is no panel; ask.
- **Agreement settles it.** Both agree on the behaviour, and the standard is quoted and supports
  it: the law or standard's text read, or the official documentation of at least two established
  products from different vendors opened (an unverified source does not count) → apply it and report
  afterwards; do not ask. Sources silent or split are no standard (`principles-control#standard-first`).
- **Timing is the coordinator's call.** They agree on the fix and differ only on when → whoever
  coordinates the work decides, preferring the earlier point when the fix is small or its area is
  already being changed, and reports the choice.
- **Still asked:** the reviewers disagree on behaviour, or no standard was opened; and, however
  well they agree, a departure from the standard, everything under **Reserved kinds**, and a money
  result no standard settles. The panel settles behaviour, never a landing.
