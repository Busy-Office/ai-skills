---
name: principle-fix-root-causes
description: "Apply when debugging or fixing a defect: trace the symptom back to the first place the system went wrong and fix it there, once, where every caller routes through; a guard is a fix only when the state it handles is legitimate."
---

# Fix root causes

**Apply when** you are fixing a bug, a failing check, or a wrong number.

**The rule.**

- **Ask why until the answer is a line of code or a fact**, not another symptom. Write the chain
  down: symptom → cause → cause.
- **Fix it at the first place it went wrong**, in the shared function every caller routes through.
  Find every caller before you edit; a fix on the reported path alone leaves the siblings broken.
- **A guard is a fix only for a legitimate state.** Catching, clamping or defaulting a value that
  should never exist hides the cause and moves the failure.
- **Every shipped line traces to evidence.** A change that "might help" is a hypothesis; when the
  evidence refutes it, take it out.

**Why.** A symptom fix passes the reported case and leaves the cause to fail somewhere quieter,
later, where it costs more to find.

**The sign you skipped it.** A `try`/`catch`, `?? 0` or retry added where the failure showed up; a
fix in one caller of a shared function; "this should cover it" with no failing case before and
passing case after.
