---
name: no-comments
description: "Use for \"no comments\", \"/no-comments\", \"strip the comments\", or when a comment narrates code, cites a decision record or excuses a workaround. An editing agent strips comments outside a keep list and flags what each excused; you fix the cause. Not for docs, commit messages or a full review (review)."
---

# No comments

**Use it** on request, or when a comment narrates code, cites a decision record or excuses a
workaround. It is a fix step: playbooks run it on a code diff before `review`, whose Comments lens
only reports what is left.

**The rule.** Code carries no comments. The reason behind code lives where it cannot go stale:
names, types and tests for the code; the commit message for its history; the project's rules and
skills for its decisions. So a comment citing a decision record or ticket goes too.

**Keep list.** Only these stay:

- license or copyright headers;
- a non-obvious behavior forced from outside the project (a vendor, platform, protocol or a
  dependency's bug), with the link that proves it;
- doc comments that define a public API's contract;
- a tool pragma (`// prettier-ignore`) for a rule that is wrong, pedantic or
  style-only; suppressing a rule that guards correctness or safety is a finding;
- a shortcut marker that names its ceiling and its upgrade trigger
  (`principle-subtract-before-you-add`); the `milestone-close` playbook collects them.

A surprise in your own code is not on the list. Rename, extract, type or redesign it until it needs
no comment.

## Steps

1. **Set the scope.** The files or diff you were given; otherwise the work branch's diff against
   the main branch, uncommitted changes included.
   **Done when:** the scope is named.
2. **Strip.** Give one editing agent the brief in
   [`references/stripper.md`](references/stripper.md), word for word, with the scope filled in. It
   deletes comments only, on the work branch, and flags the code each deleted excuse covered as
   `MUST FIX`.
   **Done when:** its report is back.
3. **Check its work.** Reject any edit to non-comment code, any edit outside the scope, any deleted
   keep-list comment, and any `MUST FIX` with a wrong reason. For a `do not remove` or `IMPORTANT`
   you cannot judge from the code around it, run `how` or `why` on its symbol; still unclear, it
   goes. A rejected report gets one fresh rerun with the fault named; a second rejection stops the
   run, reported as open.
   **Done when:** the diff touches only comments in scope.
4. **Fix each `MUST FIX` at its cause** (`principle-fix-root-causes`): delete the dead path, drop
   the parameter, call the real API, rename what needed explaining. Never add a guard that hides the
   symptom. A shape change goes to the `feature` or `refactor` playbook.
   **Done when:** every `MUST FIX` has a fix or a handoff.
5. **Encode each `CONSTRAINT`** (`do not remove`, `keep this wording`, `ask X before changing`) as
   the cheapest check that holds it: a type, a test or a lint
   (`principle-encode-lessons-in-structure`). It is reversible branch work: do it, then report it
   (`principle-decide-at-the-right-level`). A protected path follows the project's rules.
   **Done when:** each constraint has a check and its comment is gone.
6. **Prove nothing broke.** Run the targeted tests and show them passing
   (`principle-prove-it-works`), then send the diff to `review`.
   **Done when:** the test output is in hand.

A project's own comment check, if any, runs after this and keeps new comments out.

**Reply:** comments deleted; comments kept, with the reason each; every `MUST FIX` and its fix; the
constraints encoded; the tests run (Ran); anything still open.
