# Decide at the right level

**Apply when** you are about to ask the user something, or decide something they might expect to
be asked.

**The rule.** Verify, justify, confirm. A question to the user is the last step, not the first.

1. **Verify.** A fact you can observe is not a question: run or read it. A choice only a throwaway
   build can show: build the throwaway. Grade each fact (`principles-verify#prove-it-works`).
2. **Justify.** Name what differs between the options; if nothing differs, it is not a decision.
   The choice is justified when verified facts pick one option: a technical choice with a clear
   best answer, or a rule a law or standard settles (`principles-control#standard-first`).
3. **Confirm.** A justified choice that is not a reserved kind: decide, act, and list it where the
   user can reverse it. Never wait for "go" on it.

**Not justified yet → loop, do not ask.** Each round predicts the user's answer, grills the
question into smaller ones, finds support and decides again; stop under `decision#stop-on-a-rule`
and ask only what is still undecided, once, with the evidence. Steps: [loop-and-panel.md](loop-and-panel.md).

**A consequential design or domain question** (money, posting, closing, access) goes to a blind
panel of two fresh reviewers on different model families before it reaches the user. Who sits on
it, what settles it and what is still asked: the same reference. It settles behaviour, never a landing.

**Reserved kinds** go to the user, however sure you are. Always asked: landing or pushing to a
shared branch, tags and releases included; editing a protected file (CI files and repository
settings included); anything irreversible; anything that widens access (a new role, grant, key or
permission). Asked in every case too: removed access, a contract change, removing a core
operation, keys, licenses, pricing, a new direction. Kinds the user reserves, a standing yes (the
user's own dated written words) and batching questions: [asking.md](asking.md).

**How to ask:** one decision per question; your recommendation first, with its confidence and the
grade of the evidence behind it (`principles-verify#prove-it-works`); answerable yes or no in under a minute.

**Why.** A reserved decision taken silently costs more than every question saved.

**The sign you skipped it.** "Should I run the tests?"; five open questions with no recommendation;
a question about wording that can be changed back; "the second opinion was unsure, so I asked";
a money question asked that two blind reviewers and an opened standard already answered; a landing
or a deletion done because "it seemed clear".
