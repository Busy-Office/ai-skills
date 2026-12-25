---
name: principle-write-nothing-unasked
description: "Apply when reviewing or auditing someone else's project or loop (\"look at my repo\", \"audit my loop\"): write nothing into it, run none of its code unless asked, read bounded, and leave a receipt. Not for changing a project the user asked you to change (busy-office-mode)."
disable-model-invocation: true
---

# Write nothing unasked

**Apply when** you review or audit a project or loop you were not asked to change: `loop-doctor`,
`loop-economist`, `loop-atlas`, `requeue`, `sharpen-intent`, or `graph-engineer` in review mode.
`how`, `why`, `review` and `blast-radius` set their own rules.

**The rule.** The asker is not adopting a tool; the review costs their project nothing.

- **Write nothing into the target repo.** The report goes to the scratchpad or a private page. If
  they want it in the repo, they name the path. Fixes only when asked, diff shown first.
- **Run nothing of the project's:** no install, build, tests or project scripts. Only read-only git
  (`git log`, `git show`, `git status`) and the skill's own collector.
- **Read bounded.** Start from the collector's digest; open a file only to confirm a citation. The
  rest as `principle-guard-the-context-window` says.
- **One context, one pass.** No subagents unless the skill says so.
- **Leave a receipt** in the footer: what was read, what was skipped, that the repo is untouched.

**Why.** A review that changes what it reviews, or costs a build to produce, stops being asked for.
The receipt shows the cost without asking to be trusted.

**The sign you skipped it.** A review that left a new file in their repo; a test run in a project
you were only asked to look at; a footer with no counts.
