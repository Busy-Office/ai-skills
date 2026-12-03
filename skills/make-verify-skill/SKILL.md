---
name: make-verify-skill
description: "Use for \"make a verify skill\", \"how do I check this for real\", when a project cannot prove a change in the running app, or its verify skill failed for a reason other than an app defect. Writes and maintains a project-local skill that starts the real app, drives it like a user and reads the result."
---

# Make a verify skill

**Use it** when a project has no scripted way to prove a change works in the running app, or when the
project's verify skill failed for a reason that was not a defect in the app.

A test proves the code does what the test says. A verify skill proves the app does what a user sees.
It starts the real app, drives the changed surface and reads the real result. It lives in the
project, written for an agent that reads it cold, mid-task, and has never seen the app. It serves
`principle-prove-it-works`: the real path and the real value, not a proxy. Playbooks call the
project's verify skill in their verify step when one exists.

Writing it is a change to the project. Open a work branch or worktree first (`solo-flow`), and land
it the way that project lands.

## Make it

1. **Read the project, not the user.** Answer from its files. Ask only what no file shows.
   - **Surface:** what a user touches: a CLI or TUI, a server or API, a web UI, a desktop app, a
     library. Pick the primary one and note the rest.
   - **Start:** the project's own run command (README, package scripts, Makefile, an existing
     run-style skill). Ports, environment, seed data, sign-in.
   - **Drive:** an existing harness first (end-to-end specs, PTY scripts, HTTP endpoints, a debug
     port). Then a generic one: a browser for web and web-based desktop apps, a PTY or tmux session
     for a CLI or TUI, plain HTTP for a service, a short script calling the public API for a library.
   - **Observe:** what shows the result: output, exit code, response body, screenshot, a file
     written, a row stored, a message sent.
   - **Isolate:** can two instances run side by side? If not, the skill says so and drives only an
     instance it started.

   If the project does not build or start as it is, fix that first or report it exactly. A skill
   written against a broken base teaches wrong steps.
2. **Write the skill** in the project's own skills folder, by the repository's convention (e.g.
   `.claude/skills/verify/SKILL.md` or `.agents/skills/verify/SKILL.md`). In a monorepo, put it in
   the package it drives. Its description names the app, the surface and when to use it. Every
   section holds this project's real commands and handles, no placeholders:
   - **Start:** the command and the ready signal. Ready means usable, not just a process answering.
     It reaches that from an empty data folder (migrations, seed data).
   - **Check:** one read-only health check, run before driving and after any surprise: the process
     is up, the build is the right one, the port is ours.
   - **Reach and act:** how to get to the changed surface and drive it. Use stable handles (labels,
     data attributes, prompt strings, routes, command names), not coordinates or tab order.
   - **Observe:** what to capture and where it is kept. Use the real user path, not internal setters
     or test-only endpoints. Capture the action and the state after it, and side effects as well as
     the screen. For a dry-run mode, observe what it really skips; do not trust its name.
   - **Pass:** what a pass looks like and what a fail looks like.
   - **Stop:** tear down what the run started, by its id, never by process name. The evidence
     survives the teardown.
   - **Features:** the top three to five user-facing features, one short entry each: how a user
     reaches it, how to drive it, the end state that proves it, its gotchas. A journey the seed data
     cannot reach fails and says why. Never weaken it to pass.

   A helper script it ships is executable, and the skill shows its call.
3. **Prove it.** Run it once end to end against a known-good state: start, check, drive one feature,
   observe, stop, then confirm the evidence still exists. Run it again against a known-broken state
   (the fix reverted, a line broken on purpose on the work branch, a dependency stopped). It must
   report fail. A skill that passes both is not a check. Clean up after every failed try. If you
   proved it in a stand-in for the real target (a container in place of the real host), list each
   step the stand-in did that the target will not. Those stay unproven.
4. **Hand it over** through the project's own review and landing.

## Keep it current

- **A fail is a finding first.** A real defect in the app: report it, and never edit the skill to
  make it pass. A fail for any other reason (a renamed command, a moved route, a new port, a stale
  handle, a missing prerequisite) means the skill is wrong. Fix it, run it again, and land the fix
  with the change that moved it.
- **A change that adds or moves a user-facing feature** updates that feature's entry in the same
  change.
- **A maintenance pass, when asked:** read each feature's source, drive every feature live, fix the
  drift. Edit only the verify skill's own folder, never product code. Report a feature that cannot
  be reached with the prerequisite that blocked it. The outcome is clean, changed or blocked, and
  says which.

**Reply:** the verify skill's path, the surface it drives, the known-good and known-broken runs
(Ran), what stays unproven, and the branch it is on.
