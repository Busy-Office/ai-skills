---
name: no-comments
description: "Use for \"no comments\", \"/no-comments\", \"strip the comments\", or when a comment narrates code, cites a decision record or excuses a workaround. It is review's Comments lens: a fresh agent deletes every comment outside a short keep list and flags the code each one excused; you fix the flags at the cause."
---

# No comments

**Use it** on "/no-comments" or "strip the comments", or when a comment narrates the code, cites a
decision record or excuses a workaround. It is also `review`'s Comments lens: inside a review, the
lens runs the stripper brief and this skill's fix steps. Playbooks do not call it as a separate step.

Code carries no comments. The reason behind code lives where it cannot go stale: names, types and
tests for the code; the commit message for its history; the repository's rules and skills for its
decisions. A comment that cites a decision record (an ADR, a ticket thread) goes too. The rule
belongs where an agent loads it; the reason belongs in the commit that made it.

**Keep list.** Only these comments stay:

- license or copyright headers;
- a non-obvious behavior forced by something outside our control (a vendor, a platform, a
  protocol, a dependency's bug), with the link that proves it;
- doc comments that define a public API's contract;
- a tool pragma (`// prettier-ignore`, a lint suppression) whose rule is wrong, pedantic or
  style-only; a suppression of a rule that guards correctness or safety is a finding;
- a marked shortcut that names its ceiling and upgrade trigger
  (`principle-subtract-before-you-add`); `milestone-close` collects them.

A surprise in our own code is not on the list. Rename, extract, type or redesign it until no comment
is needed.

## Steps

1. **Scope.** The files or diff you were given. Otherwise the work branch's diff against the main
   branch, working tree included.
2. **Strip.** Brief one fresh agent (`principle-fresh-reviewer`) with
   [`references/stripper.md`](references/stripper.md) verbatim and the scope. It deletes comments
   only, on the work branch, and flags the code each deleted excuse pointed at as `MUST FIX`.
3. **Check its work.** Reject an edit to code that is not a comment, an edit outside the scope, a
   deleted keep-list comment, or a `MUST FIX` with a wrong reason. A `do not remove` or `IMPORTANT`
   you cannot judge from nearby code: run `how` or `why` on its symbol. Still unclear: it goes. A
   rejected report gets one fresh rerun with the failure named. A second rejection: stop and report
   it open.
4. **Fix each `MUST FIX` at its cause** (`principle-fix-root-causes`). Delete the dead path, drop the
   parameter, call the real API, rename what needed explaining. Never add a guard that hides the
   symptom. A fix that changes shape goes to the `feature` or `refactor` playbook.
5. **Encode each constraint comment** (`do not remove`, `keep this wording`, `ask X before
   changing`) as the cheapest check that holds it: a type, a test or a lint
   (`principle-encode-lessons-in-structure`). Then delete the comment. This is reversible work on the
   branch: do it and report it (`principle-decide-at-the-right-level`). A check under a path the
   repository protects follows that repository's rules.
6. **Prove nothing changed.** Run the targeted tests and show them green (`principle-prove-it-works`).
   Then the diff goes to `review`.

A repository's own comment check, if it has one (e.g. a check-comments script), runs after this and
keeps new comments out.

**Reply:** comments deleted, comments kept and why, each `MUST FIX` and how it was fixed, the
constraints encoded, the tests run (Ran), anything left open.
