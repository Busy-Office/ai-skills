---
name: principle-test-behavior-not-implementation
description: "Apply when writing, changing or keeping a test or check: assert what the code's users can observe, take expected values from the specification, and watch the test fail when that behavior breaks. Not for choosing what to build."
---

# Test behavior, not implementation

**Apply when** you write a test or a check, change one, or decide whether one stays.

**The rule.**

- **Assert what a user of the code can observe:** the return value, the stored record, the refusal
  and its code, the message sent. Not private calls, call counts or the order of internal steps.
- **Take expected values from the specification**, the standard or the user's words, before the
  code runs. A value copied from the code's own output proves only that it runs.
- **Prove it bites.** Break the behavior on purpose, see red, restore it. A regression check must
  fail on the real past mistake it guards.
- **Leave one small check behind** for non-trivial logic (a branch, a loop, a parser, a money or
  security path): the smallest test that fails if it breaks. A trivial one-liner needs none.
- **A test you had to edit means behavior changed.** Say so; do not pass it off as a fix.
- **Write the expected result before the run.** Never delete, weaken or skip a test to make a
  check pass; a cut names every removed test.

**Why.** A test tied to internals breaks on every refactor and still passes when the behavior is
wrong. It costs work twice and protects nothing.

**The sign you skipped it.** A test that mocks the thing it tests; an expected value pasted from a
run; a refactor that turned twenty tests red with no behavior change; a check nobody ever saw fail.
