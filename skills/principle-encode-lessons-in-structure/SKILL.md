---
name: principle-encode-lessons-in-structure
description: "Apply when the same mistake or correction happens twice (\"I already told you\", \"again\"), or you would write an instruction that already exists: make it a type, a check or a test; prose only for judgment calls. Not for running the repair (correct) or finding lessons in a session (retro)."
---

# Encode lessons in structure

**Apply when** a mistake recurs, the user corrects the same thing twice, or you are writing an
instruction a second time.

**The rule.** A mistake made twice becomes structure, at the highest rung that works:

1. **Architecture:** one owner per piece of state, one supported way. Delete the old way an agent
   would copy. A generated file is owned by its source: edit the source and regenerate.
2. **A type** that cannot hold bad state.
3. **A check** in the gate, with an error that names the fix.
4. **A test** of the behavior.
5. **Prose**, last, only for a judgment call no machine can make.

- **Rules go to the reviewer, not the implementer.** A judgment rule becomes a review lens, not
  text every implementer must read first.
- **Instruction files shrink.** A lesson that becomes structure takes its line out of `AGENTS.md`,
  `CLAUDE.md` or the skill that held it.
- **The new check must fail on the real past mistake** (`principle-test-behavior-not-implementation`).
- **A lint rule is a tripwire.** It flags the shapes it can see; review catches the rest, and the
  rule says which is which. Each message ends with the fix (`path:line: what — fix`). Prove it red
  first on a real violation, with a set of look-alikes that must pass. Keep the lint within its
  speed budget. Adding or tightening a rule is yours; loosening one is the user's call.

`correct` runs the full procedure on a repository.

**Why.** A line in an instruction file enforces nothing. Nothing fails when an agent skips it, and
the next agent sees only the files it opened.

**The sign you skipped it.** A rules file that grows a line per incident; "remember to …" in a
brief; the same review finding in two batches.
