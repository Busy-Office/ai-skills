---
name: principle-subtract-before-you-add
description: "Apply when sizing a change, refactoring, or tempted to add a layer, option, file, dependency or rule: remove what the change makes dead first, then make the smallest diff that solves the asked problem. Never cuts validation or security. Not for reviewing a finished diff (review's over-building lens)."
---

# Subtract before you add

**Apply when** you plan a change, a refactor, a new skill, doc or rule, or feel pulled toward an
abstraction, a flag, a wrapper or something "for later".

**The rule.**

- **Does it need to exist?** If not, say so in one line and stop.
- **Look before you write.** Reuse the helper, pattern or rule already there.
- **Before writing new code, try in order:** the standard library; a native platform feature (a
  database constraint over app code, CSS over script); a dependency already installed; one line. A
  new dependency is scope growth: stop and ask (`principle-stop-on-a-rule`).
- **Delete what the change makes dead** (the old path, the stale doc line, the duplicate rule) in
  the same change.
- **Then make the smallest diff** that solves the asked problem, after reading the whole flow it
  touches. No interface with one implementation, no option nobody sets, no scaffolding for a
  request nobody made.
- **Never subtract** validation at a trust boundary, error handling that prevents data loss,
  security, or anything the user asked for.
- **Mark a deliberate shortcut** with a known ceiling using the project's marker word, if any
  (`shortcut: one global lock; per-account locks past 50 writes/s`): the ceiling, then what
  triggers the upgrade. A marker with no trigger is a finding.
- **Report what you skipped** in one line: "skipped X, add it when Y".
- **Name the excess and the deficit** before calling it done: what the change does beyond the ask
  (a helper with one caller, a flag, a compatibility shim nothing old still calls, a check on an
  internal boundary, a test beyond one per behavior, mannered prose where a plain sentence does),
  and what the ask still lacks. Remove the excess; never trim into a deficit.

**Why.** Every added line is read by every later agent. Code and rules grow by default and shrink
only on purpose.

**The sign you skipped it.** A new helper next to an existing one; a new rule restating an old one;
a "flexible" option with one caller; a diff whose line count only goes up.
