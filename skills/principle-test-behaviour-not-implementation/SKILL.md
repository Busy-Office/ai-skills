---
name: principle-test-behaviour-not-implementation
description: "Apply when writing, changing or keeping a test or a check: assert what the code's users can observe, with expected values from the specification, and prove it fails when that behaviour breaks."
---

# Test behaviour, not implementation

**Apply when** you write a test or a check, change one, or decide whether one stays.

**The rule.**

- **Assert what a user of the code can observe:** the return value, the stored record, the refusal
  and its code, the message sent. Not private calls, call counts or the order of internal steps.
- **Expected values come from the specification**, the standard or the user's words, worked out
  before the code runs. A value copied from the code's own output proves only that it runs.
- **Prove it bites.** Break the behaviour on purpose, see the test go red, restore it. A new check
  bites on the real past mistake it was written for.
- **A test you had to edit marks a behaviour change.** Name it; do not slip it in as a fix.

**Why.** A test tied to internals breaks on every refactor and still passes when the behaviour is
wrong. It costs work twice and protects nothing.

**The sign you skipped it.** A test that mocks the thing it tests; an expected value pasted from a
run; a refactor that turned twenty tests red with no behaviour changed; a check never seen failing.
