# No comments

**Use it** on request, or when a comment narrates code, cites a decision record or excuses a
workaround. It is the `review` skill's no-comments mode: the implementer's editing step before
review on a code diff. The reviewers never run it; the Comments lens only reports what is left.

**The rule.** Code carries no comments. The reason behind code lives where it cannot go stale:
names, types and tests for the code; the commit message for its history; the project's rules and
skills for its decisions. So a comment citing a decision record or ticket goes too.

**Keep list.** Only the cases listed in the brief,
[`stripper.md`](stripper.md), stay; that list is the one copy.

A surprise in your own code is not on the list. Rename, extract, type or redesign it until it needs
no comment.

## Steps

1. **Set the scope.** The files or diff you were given; otherwise the work branch's diff against
   the main branch, uncommitted changes included.
   **Done when:** the scope is named.
2. **Strip.** Give one editing agent the brief in
   [`stripper.md`](stripper.md), word for word, with the scope filled in. It
   deletes comments only, on the work branch, and flags the code each deleted excuse covered as
   `MUST FIX`.
   **Done when:** its report is back.
3. **Check its work.** Reject any edit to non-comment code, any edit outside the scope, any deleted
   keep-list comment, and any `MUST FIX` with a wrong reason. For a `do not remove` or `IMPORTANT`
   you cannot judge from the code around it, run `understand#how` or `understand#why` on its symbol; still unclear, it
   goes. A rejected report gets one fresh rerun with the fault named; a second rejection stops the
   run, reported as open.
   **Done when:** the diff touches only comments in scope.
4. **Fix each `MUST FIX` at its cause** (`principles-verify#fix-root-causes`): delete the dead path, drop
   the parameter, call the real API, rename what needed explaining. Never add a guard that hides the
   symptom. A shape change goes to the `feature` or `refactor` playbook.
   **Done when:** every `MUST FIX` has a fix or a handoff.
5. **Encode each `CONSTRAINT`** (`do not remove`, `keep this wording`, `ask X before changing`) as
   the cheapest check that holds it: a type, a test or a lint
   (`principles-output#encode-lessons-in-structure`). It is reversible branch work: do it, then report it
   (`decision#decide-at-the-right-level`). A protected path follows the project's rules.
   **Done when:** each constraint has a check and its comment is gone.
6. **Prove nothing broke.** Run the targeted tests and show them passing
   (`principles-verify#prove-it-works`).
   **Done when:** the test output is in hand.

A project's own comment check, if any, runs after this and keeps new comments out.

**Reply:** comments deleted; comments kept, with the reason each; every `MUST FIX` and its fix; the
constraints encoded; the tests run (Ran); anything still open.
