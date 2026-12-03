---
name: principle-test-behaviour-not-implementation
description: "Apply when writing, changing or keeping a test: assert what the code's users can observe, with expected values from the specification rather than from the code, so the test fails when that behaviour breaks and keeps passing when only the internals change."
---

# Test behaviour, not implementation

**Apply when** you write a test, change one, or decide whether one stays.

**The rule.**

- **Assert what a user of the code can observe:** the return value, the stored record, the refusal
  and its code, the message sent. Not private calls, call counts or the order of internal steps.
- **Expected values come from the specification**, the standard or the user's words, worked out
  before the code runs. A value copied from the code's own output proves only that it runs.
- **Prove it bites.** Break the behaviour on purpose; the test goes red; restore it.
- **A test you had to edit marks a behaviour change.** Name it; do not slip it in as a fix.

**Why.** A test tied to internals breaks on every refactor and still passes when the behaviour is
wrong, so it costs work twice and protects nothing.

**The sign you skipped it.** A test that mocks the thing it tests; an expected value pasted from a
run; a refactor that turned twenty tests red with no behaviour changed.
