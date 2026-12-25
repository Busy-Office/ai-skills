---
name: make-verify-skill
description: "Use for \"make a verify skill\", \"check this for real\", when nothing proves a change in the app, or a verify skill broke without an app bug. Writes a project skill that runs the real app and reads the result. Not for diff review (review) or the proof rule (principles-verify#prove-it-works)."
disable-model-invocation: true
---

# Make a verify skill

**A test shows the code does what the test says; a verify skill shows the app does what a user
sees.** It starts the real app, drives the changed surface the way a user would and reads the real
result. It lives inside the project and is written for an agent that has never seen the app and
opens it cold, mid-task. It is how a project meets `principles-verify#prove-it-works` on the running app.

Writing it changes the project: start a work branch or worktree (`solo-flow`) and land it the way
the project lands.

## Steps

1. **Learn the app from its files.** Ask the user only what no file answers.
   - **Surface:** what a user touches: CLI or TUI, server or API, web UI, desktop app, library.
     Pick the main one; note the others.
   - **Start:** the project's own run command (README, package scripts, Makefile, an existing run
     skill), plus ports, environment, seed data and sign-in.
   - **Drive:** an existing harness first (end-to-end specs, PTY scripts, HTTP endpoints, a debug
     port). Otherwise a generic one: a browser for web and web-based desktop apps, a PTY or tmux
     session for a CLI or TUI, plain HTTP for a service, a short script on the public API for a
     library.
   - **Observe:** where the result shows: output, exit code, response body, screenshot, file
     written, row stored, message sent.
   - **Isolate:** can two copies run side by side? If not, the skill says so and drives only a copy
     it started.

   If the app does not build or start as it is, fix that or report it exactly. Steps written
   against a broken base are wrong steps.
   **Done when:** each of the five has a real answer from a file or a run.
2. **Write the skill** in the project's skills folder, following its convention (for example
   `.claude/skills/verify/SKILL.md` or `.agents/skills/verify/SKILL.md`); in a monorepo, inside the
   package it drives. The description names the app, the surface and when to use it. Every section
   holds real commands and handles, never placeholders:
   - **Start:** the command and the ready signal. Ready means usable, not just a process that
     answers, and it gets there from an empty data folder (migrations, seed data).
   - **Check:** one read-only health check, run before driving and after any surprise: the process
     is up, it is the right build, the port is ours.
   - **Reach and act:** how to get to the changed surface and drive it, by stable handles (labels,
     data attributes, prompt strings, routes, command names), never coordinates or tab order.
   - **Observe:** what to capture and where it is saved. Take the real user path, not internal
     setters or test-only endpoints. Capture the action, the state after it, and side effects
     beyond the screen. For a dry-run mode, observe what it really skips, not what its name says.
   - **Pass:** what pass looks like and what fail looks like.
   - **Stop:** tear down what the run started by its id, never by process name. The evidence
     outlives the teardown.
   - **Features:** the top three to five user-facing features, one short entry each: how a user
     gets there, how to drive it, the end state that proves it, its gotchas. A journey the seed
     data cannot reach fails and says why; never soften it to pass.

   Any helper script it ships is executable, and the skill shows how to call it.
   **Done when:** no section holds a placeholder.
3. **Prove the skill.** Run it end to end on a known-good state: start, check, drive one feature,
   observe, stop, then confirm the evidence is still there. Run it again on a known-broken state
   (the fix reverted, a line broken on purpose on the work branch, a dependency stopped); it must
   report fail. A skill that passes both checks nothing. Clean up after every failed try. If you
   proved it in a stand-in (a container instead of the real host), list each step the stand-in did
   that the real target will not; those stay unproven.
   **Done when:** the good run passed and the broken run failed (Ran).
4. **Hand it over** through the project's own review and landing.
   **Done when:** it is on the branch, under review.

## Keep it current

- **Read a fail before you touch the skill.** A real app bug: report it; never edit the skill to
  make it pass. Any other cause (a renamed command, a moved route, a new port, a stale handle, a
  missing prerequisite) means the skill is wrong: fix it, run it again, and land the fix with the
  change that broke it.
- **A change that adds or moves a user-facing feature** updates that feature's entry in the same
  change.
- **A maintenance pass, when asked:** read each feature's source, drive every feature live and fix
  the drift. Edit only the verify skill's folder, never product code. Report any feature you could
  not reach and the prerequisite that blocked it. Say whether the outcome is clean, changed or
  blocked.

## Daily drift check

A read-only run the project schedules once a day (its own scheduler, routine or loop), so drift is
found before a change needs the skill.

1. **Source check, read-only:** for each feature entry, open the files its handles point at (routes,
   labels, command names, ports, seed data) and note each handle that no longer matches.
2. **Live pass:** start, check, drive every feature and observe, exactly as the skill says, on a
   copy it started; then stop and keep the evidence.
3. **Verdict, one of three:**
   - `clean`: every handle matched and every feature passed.
   - `changed`: a handle moved or a feature failed for a cause outside the app (a renamed command, a
     new port). It opens a maintenance pass above; the daily run itself edits nothing.
   - `blocked`: the app did not start or a prerequisite is missing; name it.
   A feature that failed because the app is wrong is a bug report, never `changed`.

It never edits product code or the skill, never pushes, and writes only its evidence and one line
per run: date, verdict, features passed of total, the first blocker.

**Done when:** the day's line and evidence exist, with one verdict.

## Formal models, opt in

For a high-cost invariant only (concurrency, locking, or money that must balance), a small formal
model can check what no run will reach: [references/formal-verify.md](references/formal-verify.md).
It adds to the verify skill; it never replaces driving the real app.

**Reply:** the verify skill's path, the surface it drives, the known-good and known-broken runs
(Ran), what stays unproven, and the branch it is on. For a daily drift check: the verdict, features
passed of total, and the first blocker.
