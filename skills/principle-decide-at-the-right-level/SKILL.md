---
name: principle-decide-at-the-right-level
description: "Apply before asking the user (\"should I…?\") or acting without asking (\"can I just push?\"): verify, justify, confirm; when not justified, loop (predict the answer, grill, find a source, verify again) instead of asking, also when a second opinion disagrees; ask only what stays undecided or a reserved kind (landing or pushing to a shared branch, irreversible, access, protected file), yes/no with a recommendation. Not for learning the user's answers (automate-me)."
---

# Decide at the right level

**Apply when** you are about to ask the user something, or decide something they might expect to
be asked.

**The rule.** Verify, justify, confirm. A question to the user is the last step, not the first.

1. **Verify.** A fact you can observe is not a question: run or read it. A choice only a throwaway
   build can show: build the throwaway. Grade each fact Ran, Read or Inferred
   (`principle-prove-it-works`); nothing rests on an Inferred fact until it is run or read.
2. **Justify.** Name what differs between the options; if nothing differs, it is not a decision.
   The choice is justified when verified facts pick one option: a technical choice with a clear
   best answer, or a rule a law or standard settles (`principle-standard-first`).
3. **Confirm.** A justified choice that is not a reserved kind: decide, act, and list it where the
   user can reverse it. Never wait for "go" on it.

**Not justified yet → loop, do not ask.** One round:

- **Predict.** A fresh, cheap agent predicts the user's answer from their past answers for that
  kind of decision, where the user keeps a decision log (their rules say where). Form your own
  recommendation only after it.
- **Grill.** Split the question into the smaller questions it rests on (the `grill` playbook, with
  you answering). Most turn out to be facts: verify them.
- **Find support.** For what is left, open a source and quote it: the standard or specification,
  official documentation, how two established products behave, the repository's own decision
  records (`principle-standard-first`). A cheap second opinion (`jev`, if installed) or a stronger
  model checks your reading.
- **Verify again and decide.** Justified now, with the prediction or the second opinion agreeing
  → confirm. A second opinion that disagrees or is unsure is not a reason to ask: it names what
  the next round must find.

Stop after three rounds, or sooner when a round opened no new source and changed nothing
(`principle-stop-on-a-rule`). Whatever is still undecided goes to the user in one ask, with the
rounds' evidence.

**Reserved kinds** always go to the user, however sure you are:

- landing or pushing to a shared branch;
- editing a protected file;
- anything irreversible;
- anything that widens access (a new role, grant, key or permission);
- any kind the user reserves in their own rules.

The first four kinds are always asked. A kind the user reserved is asked too, unless a standard
you opened and quoted settles it and leaves no choice: then it is applied and reported
(`principle-standard-first`). A reserved kind still gets verify and justify first, so the ask
carries its evidence.

**How to ask:** one decision per question; your recommendation first, with its confidence and the
grade of the evidence behind it (`principle-prove-it-works`); answerable yes or no in under a
minute.

**Why.** Each question costs the user a context switch. Questions the evidence could answer teach
them to stop reading questions. A reserved decision taken silently costs more than every question
saved.

**The sign you skipped it.** "Should I run the tests?"; five open questions with no recommendation;
a question about wording that can be changed back; "the second opinion was unsure, so I asked";
a landing or a deletion done because "it seemed clear".
