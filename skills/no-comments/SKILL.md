---
name: no-comments
description: "Strips comments from a diff or files before review: a fresh agent deletes every comment outside a short keep list (licence headers, public API contracts, outside constraints, justified tool pragmas, marked shortcuts) and flags the code a comment was excusing; you fix the flags at the cause and turn constraint comments into checks. Use before a diff goes to review, on 'no comments', '/no-comments', 'strip the comments', or when a comment cites a decision record, narrates the code, or excuses a workaround."
---

# No comments

Code carries no comments. The *why* lives where it cannot go stale: names, types and tests for the
code; the commit message for its history; the repository's rules and skills for its decisions. A
comment that cites a decision record (an ADR, a ticket's discussion) dies with the rest: the rule
belongs where an agent loads it, the reason in the commit that made it.

**Keep list**, the only comments that stay:

- licence or copyright headers;
- a non-obvious behaviour forced by something outside our control (a vendor, a platform, a
  protocol, a dependency's bug), with the link that proves it;
- doc comments that define a public API's contract;
- a tool pragma (`// prettier-ignore`, a lint suppression) whose rule is wrong, pedantic or
  style-only; a suppression of a rule that guards correctness or safety is a finding;
- a marked shortcut the user's tooling collects.

A surprise in our own code is not on the list: rename, extract, type or redesign it until the
comment is unnecessary.

## Steps

1. **Scope.** The files or diff you were given; otherwise the work branch's diff against the main
   branch, working tree included.
2. **Strip.** One fresh agent (`principle-fresh-reviewer`), briefed with
   [`references/stripper.md`](references/stripper.md) verbatim and the scope. It deletes comments
   only, on the work branch, and flags the code each deleted excuse pointed at as `MUST FIX`.
3. **Check its work.** Reject an edit to code that is not a comment, an edit outside the scope, a
   deleted keep-list comment, or a `MUST FIX` whose reason is wrong. A `do not remove` or
   `IMPORTANT` you cannot judge from nearby code → `busy-office:how` or `busy-office:why` on its
   symbol; still unclear → it goes. A rejected report → one fresh rerun with the failure named; a
   second rejection → stop and report it open.
4. **Fix each `MUST FIX` at its cause** (`principle-fix-root-causes`): delete the dead path, drop
   the parameter, call the real API, rename what needed explaining. A fix that changes shape → the
   `feature` or `refactor` playbook. Never a guard that hides the symptom.
5. **Encode each constraint comment** (`do not remove`, `keep this wording`, `ask X before
   changing`) as the cheapest check that holds it: a type, a test, a lint
   (`principle-encode-lessons-in-structure`), then delete the comment. Reversible work on the
   branch: do it and report it (`principle-decide-at-the-right-level`). A check under a path the
   repository protects follows that repository's rules.
6. **Prove nothing changed**: the targeted tests, run, green (`principle-prove-it-works`). Then the
   diff goes to `busy-office:review`.

A repository's own comment check, if it has one (e.g. a check-comments script), runs after this
and keeps new comments out.

**Reply:** comments deleted, comments kept and why, `MUST FIX` flags and how each was fixed,
constraints encoded, the tests run (Ran), anything left open.
