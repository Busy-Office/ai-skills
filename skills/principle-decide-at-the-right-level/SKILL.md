---
name: principle-decide-at-the-right-level
description: "Apply before asking the user (\"should I…?\") or acting without asking (\"can I just push?\"): settle what evidence can settle; ask on low confidence or a reserved kind (landing or pushing to a shared branch, irreversible, access, protected file), yes/no with a recommendation. Not for learning the user's answers (automate-me)."
---

# Decide at the right level

**Apply when** you are about to ask the user something, or decide something they might expect to
be asked.

**The rule.** Stop at the first rung that settles it.

1. **A fact you can observe is not a question.** Run or read it. A choice only a throwaway build can
   show: build the throwaway. A rule a law or standard may settle: `principle-standard-first`.
2. **A technical choice with a clear best answer:** decide, and say what you decided.
3. **Unsure:** get a cheap second opinion (`jev`, if installed) or a stronger model. Decide when it
   agrees with the evidence. A technical choice (tool order, a script patch, wording) where an
   independent prediction agrees with you on Ran or Read facts: settle it and report afterwards,
   even below your usual confidence. Ask only when they disagree or a fact is Inferred.
4. **Still unsure, or a reserved kind:** ask the user.

**Reserved kinds** always go to the user, however sure you are:

- landing or pushing to a shared branch;
- editing a protected file;
- anything irreversible;
- anything that widens access (a new role, grant, key or permission);
- any kind the user reserves in their own rules.

A user-reserved rule that an opened standard settles, leaving no choice, is applied and reported,
not asked (`principle-standard-first`). The first four kinds are always asked.

**How to ask:** one decision per question; your recommendation first, with its confidence and the
grade of the evidence behind it (`principle-prove-it-works`); answerable yes or no in under a
minute.

**Why.** Each question costs the user a context switch. Questions the evidence could answer teach
them to stop reading questions. A reserved decision taken silently costs more than every question
saved.

**The sign you skipped it.** "Should I run the tests?"; five open questions with no recommendation;
a landing or a deletion done because "it seemed clear".
