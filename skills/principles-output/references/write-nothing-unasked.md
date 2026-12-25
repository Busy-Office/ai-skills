# Write nothing unasked

**Apply when** you review or audit a project or loop you were not asked to change: `loop-audit#doctor`,
`loop-audit#economist`, `loop-audit#atlas`, `queue-and-intent#queue`, `queue-and-intent#intent`, or `orchestrate#graph` in review mode.
`understand#how`, `understand#why`, `review` and `blast-radius` set their own rules.

**The rule.** The asker is not adopting a tool; the review costs their project nothing.

- **Write nothing into the target repo.** The report goes to the scratchpad or a private page. If
  they want it in the repo, they name the path. Fixes only when asked, diff shown first.
- **Run nothing of the project's:** no install, build, tests or project scripts. Only read-only git
  (`git log`, `git show`, `git status`) and the skill's own collector.
- **Read bounded.** Start from the collector's digest; open a file only to confirm a citation. The
  rest as `principles-control#guard-the-context-window` says.
- **One context, one pass.** No subagents unless the skill says so.
- **Leave a receipt** in the footer: what was read, what was skipped, that the repo is untouched.

**Why.** A review that changes what it reviews, or costs a build to produce, stops being asked for.
The receipt shows the cost without asking to be trusted.

**The sign you skipped it.** A review that left a new file in their repo; a test run in a project
you were only asked to look at; a footer with no counts.
