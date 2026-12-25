---
name: principle-fix-root-causes
description: "Apply when fixing a bug, a failing check or a wrong number (\"fix this error\", \"it crashes when…\"): trace the symptom to where things first went wrong and fix it there, once, where every caller passes. Not for a second fix that failed the same way (principle-attack-the-premise)."
disable-model-invocation: true
---

# Fix root causes

**Apply when** you are fixing a bug, a failing check or a wrong number.

**The rule.**

- **Ask why until the answer is a line of code or a fact,** not another symptom. Write the chain:
  symptom → cause → cause.
- **Fix it where it first went wrong,** in the shared code every caller passes through. List the
  callers before you edit; a fix on the reported path alone leaves the others broken.
- **A guard is a fix only for a legitimate state.** Catching, clamping or defaulting a value that
  should never exist hides the cause.
- **Every shipped line rests on evidence.** A change that "might help" is a hypothesis; when the
  evidence refutes it, remove it. Two fixes on one belief failed: `principle-attack-the-premise`.

**Why.** A symptom fix passes the reported case and leaves the cause to fail later, somewhere
quieter and costlier.

**The sign you skipped it.** A `try`/`catch`, `?? 0` or retry added where the failure showed up; a
fix in one caller of a shared function; "this should cover it" with no failing case before and no
passing case after.
