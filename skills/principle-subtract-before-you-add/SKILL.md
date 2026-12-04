---
name: principle-subtract-before-you-add
description: "Apply when sizing a change, refactoring, or tempted to add a layer, option, file or rule: remove what the change makes dead first, then make the smallest diff that solves the asked problem."
---

# Subtract before you add

**Apply when** you plan a change, a refactor, a new skill, doc or rule, or feel the pull toward an
abstraction, a config flag, a wrapper or something "for later".

**The rule.**

- **Does it need to exist?** If not, say so in one line and stop.
- **Look before you write.** Reuse the helper, pattern or rule already here.
- **Before new code, try in order:** the standard library; a native platform feature (a database
  constraint over app code, CSS over script); a dependency already installed; one line. A new
  dependency is scope growth: stop and ask (`principle-stop-on-a-rule`).
- **Remove what the change makes dead** (the old path, the stale doc line, the duplicate rule) in
  the same change as the addition.
- **Then make the smallest diff** that solves the problem asked, after reading the whole flow it
  touches: no interface with one implementation, no option nobody sets, no scaffolding for a
  request nobody made.
- **Never subtract** validation at a boundary, error handling that prevents data loss, security, or
  anything the user asked for.
- **Mark a deliberate shortcut with a known ceiling** with the project's marker word, if it has one
  (e.g. `shortcut: one global lock; per-account locks past 50 writes/s`): the ceiling, then the
  trigger to upgrade. A marker with no trigger is a finding.
- **Report what you skipped** in one line: "skipped X, add it when Y".

**Why.** Every added line is read by every later agent. A codebase or a rules file grows by default
and shrinks only on purpose.

**The sign you skipped it.** A new helper beside an existing one; a new rule restating an old one; a
"flexible" option with one caller; a diff whose line count only goes up.
