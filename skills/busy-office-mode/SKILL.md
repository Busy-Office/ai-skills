---
name: busy-office-mode
description: "Use when a task touches more than one file, changes something others call or stored data, involves a design choice, or is a bug of unknown cause. Opens the matching playbook's steps as todos and indexes every skill. Not for a task one skill already fits (how, why, review)."
---

# Busy Office mode

Answer three questions, open the playbooks they point to as todos, and work through them. A request
naming one job ("why is X", "how does Y work", "review this") goes straight to that skill.

## Route

1. **How is it run?** Interactive unless told otherwise. `goal-run` when the user is away and the
   goal has milestones. `loop-tick` for one unattended, scheduled run.
2. **What kind of work is it?** One of `feature`, `bug-fix`, `perf-issue`, `refactor`,
   `investigation`, `prototype`, `grill`, `plugin-release`, `authoring-a-skill`, or a project
   playbook whose `when:` line matches the request. Add every project playbook that extends the one
   you chose. Two fit → take the one whose deliverable the user asked for. Multi-step work that none
   fits → `figure-it-out`.
3. **What closes it?** `landing`, `milestone-close`, `pause-safely` or `session-pickup`. Do not
   choose one up front: the work playbook or the run mode calls it at a set point. Pause and pickup
   also run whenever the user asks for them.

The bundled playbooks are `playbooks/<name>.md` next to this file. A repository keeps its own in
`.agents/playbooks/`; read [references/project-playbooks.md](references/project-playbooks.md)
before applying one.

Open todos whose first items are the playbooks' steps, in order, each naming the skill it calls.
With no todo tool, use a numbered list in the reply. A step you decide to skip stays on the list as
`skip: <reason>`.

## How to work

- **Deciding:** `principle-decide-at-the-right-level`. Reversible local work on a work branch: do
  it, then report. "Keep going" or "I'm away": keep going and collect the questions in one list.
- **Agents:** brief and tier each one through `deploy-agents`. Every round, fix or retry, gets a
  new agent with the whole brief; stop an abandoned agent before starting its replacement. No
  independent reviewer could run → the review gate stays closed (`principle-fresh-reviewer`).
- **The reply:** the answer first, in one line (`principle-names-first`). Grade each claim in the
  sentence that makes it, and never hand the user a check you could run yourself
  (`principle-prove-it-works`). Link only what you made or read in this session.

## Skills

| layer | skill: what it is for |
|---|---|
| Plan | `in-your-own-words`: run by the user; say back goal, problem, assumptions and scope before building · `sharpen-intent`: make the project's purpose document steer · `requeue`: rank and sharpen what to work on next · `functional-design`: one page of rules with ids for new behavior, each settled from its source and cited by a test |
| Understand | `how`: how a part works, traced to `file:line` · `why`: why it is that way, from history and decision records · `blast-radius`: what a change breaks outside its diff |
| Check the work | `review`: fresh reviewers judge work against the goal, by lens (its comments lens reports leftovers) · `no-comments`: before review, strip comments outside a keep list and fix what they excused · `make-verify-skill`: a project skill that proves a change in the running app |
| Learn | `correct`: make a repeated mistake impossible · `retro`: lessons from a session or a period, each tied to a moment · `calibrate-skills`: one verdict per skill across a library |
| Delegate | `deploy-agents`: model, effort and brief for every spawn · `graph-engineer`: the shape of one multi-agent run |
| Delivery | `solo-flow`: branches, worktrees and releases for a single-writer repository |
| Write | `write-docs`: docs, decision records and diagrams, one truth per fact, drawn from repository facts |
| Status | `progress-dashboard`: one page answering "where are we" |
| Loop audits, on request | `loop-doctor`: the loop's design · `loop-economist`: what its runs cost · `loop-atlas`: the loop and its crew, drawn; their hand-offs are in [references/loop-family.md](references/loop-family.md) |
| Runtime | `jev`, if installed: a cheap typed second opinion at a decision point · `containers`: databases and services for development and tests |
| Setup, run by the user | `automate-me`: a "How I work" section for the user's global instructions |

## Principles

Load a principle when its "Apply when" fires, and name it in the reply where it changed a decision.

- **Verifying.** `principle-prove-it-works` before saying done or citing a claim.
  `principle-fresh-reviewer` when work is about to be judged.
  `principle-test-behavior-not-implementation` when writing or keeping a test.
  `principle-fix-root-causes` when fixing a defect. `principle-attack-the-premise` when two fixes
  built on one belief failed the same check. `principle-explain-the-number` before trusting a
  measured number.
- **Deciding.** `principle-decide-at-the-right-level` before asking the user or acting for them.
  `principle-standard-first` when a law, a standard or established products may settle a rule.
  `principle-stop-on-a-rule` when work runs in rounds or retries.
- **Machine and context.** `principle-guard-the-machine` before spawning agents or running a suite.
  `principle-guard-the-context-window` when a task needs wide reading.
- **Design.** `principle-subtract-before-you-add` when sizing a change or tempted to add.
  `principle-make-operations-idempotent` when a step can be retried or interrupted.
  `principle-evolve-without-breaking` when a change alters stored data, a contract or a version.
  `principle-encode-lessons-in-structure` when a correction comes back a second time.
  `principle-model-the-domain` when logic holds state or branches on a value's shape.
  `principle-boundary-discipline` when writing validation, parsing, errors, an adapter or a call
  into another module.
- **Writing.** `principle-names-first` when writing anything a person reads.
- **Auditing others.** `principle-write-nothing-unasked` when reviewing someone else's project.

**Reply:** a first line with the three answers, e.g. "Interactive · feature + project schema-change
· closes with landing", then the todos.
