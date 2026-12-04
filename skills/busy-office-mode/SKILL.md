---
name: busy-office-mode
description: "Use when a task touches more than one file, changes something others call or stored data, involves a design choice, or is a bug of unknown cause. Asks how it is run, what kind of work it is and what closes it, then opens the playbook's steps as todos. Indexes the skills."
---

# Busy Office mode

Answer three questions, open the playbooks they name as todos, then work them. When the request
already names one skill ("why is X", "how does Y work", "review this"), use that skill directly.

## Route

1. **How is it run?** Interactive, the default. `goal-run` when the user is away and the goal has
   milestones. `loop-tick` for one unattended scheduled run.
2. **What kind of work?** One of `feature`, `bug-fix`, `perf-issue`, `refactor`, `investigation`,
   `prototype`, `grill`, `study-before-asking`, `plugin-release`, `authoring-a-skill`, or a project
   playbook whose `when:` matches. Add any project playbook that extends the one you picked. Two
   fit → take the one that names the deliverable the user asked for. Multi-step work that none
   fits → `figure-it-out`.
3. **What closes it?** `landing`, `milestone-close`, `pause-safely`, `session-pickup`. Never pick
   one at the start: the work playbook or the run mode calls it at a fixed point. Pause and pickup
   also run when the user asks for them.

The playbooks are `playbooks/<name>.md` beside this skill. A repository's own playbooks are in
`.agents/playbooks/`; read [references/project-playbooks.md](references/project-playbooks.md)
before you apply one.

Open todos whose first items are the playbooks' steps, in order, each naming the skill it calls. No
todo tool → a numbered list in the reply. A step you choose not to do stays listed as
`skip: <reason>`.

## How to work

- **Deciding:** `principle-decide-at-the-right-level`. Reversible local work on a work branch: do
  it and report after. "Keep going" or "I'm away": keep going and hold the questions in one list.
- **Agents:** brief and tier each one with `deploy-agents`. A fresh agent for each round, fix or
  retry, given the whole brief again; stop an abandoned agent before you start its replacement.
  No independent reviewer could run → the review gate stays closed (`principle-fresh-reviewer`).
- **The reply:** the answer first, in one line (`principle-names-first`). Grade every claim in the same sentence, and
  never hand the user a check you could run (`principle-prove-it-works`). Link only what you made
  or read in this session.

## Skills

| group | skills |
|---|---|
| Plan | `in-your-own-words` (slash-only), `sharpen-intent`, `requeue`, `functional-design` (new behavior: one page of rules with ids, each tied to a test) |
| Understand | `busy-office:how`, `busy-office:why`, `busy-office:blast-radius` |
| Check the work | `busy-office:review` (its comments lens runs `busy-office:no-comments`), `make-verify-skill` (no scripted way to prove a change in the running app) |
| Learn | `busy-office:correct`, `retro`, `calibrate-skills` |
| Delegate | `deploy-agents` (every spawn and brief), `graph-engineer` (the shape of one multi-agent run) |
| Delivery | `solo-flow` (branches, worktrees, release tags) |
| Status | `progress-dashboard` ("where are we") |
| Loop audits, on request | `loop-doctor`, `loop-economist`, `loop-atlas`; their hand-offs are in [references/loop-family.md](references/loop-family.md) |
| Runtime | `jev`, if installed (a cheap second opinion at a decision point); `containers` (databases and services for development and tests) |
| Setup, run by the user | `busy-office:automate-me` |

## Principles

Load one when its "apply when" fires. Name it in the reply where it changed a decision.

- **Verifying.** `principle-prove-it-works` before saying done or citing a claim.
  `principle-fresh-reviewer` when work is about to be judged.
  `principle-test-behavior-not-implementation` when writing or keeping a test.
  `principle-fix-root-causes` when fixing a defect. `principle-attack-the-premise` when two fixes on
  one premise failed the same check. `principle-explain-the-number` before trusting a measured
  number.
- **Deciding.** `principle-decide-at-the-right-level` before asking the user or deciding for them.
  `principle-standard-first` when a law, standard or major product may settle a rule.
  `principle-stop-on-a-rule` when work goes in rounds or retries.
- **Machine and context.** `principle-guard-the-machine` before spawning agents or running a suite.
  `principle-guard-the-context-window` when a task needs wide reading.
- **Design.** `principle-subtract-before-you-add` when sizing a change or tempted to add.
  `principle-make-operations-idempotent` when a step can be retried or interrupted.
  `principle-encode-lessons-in-structure` when a correction happens a second time.
  `principle-model-the-domain` when logic holds state or branches on a value's shape.
  `principle-boundary-discipline` when writing validation, parsing, errors or an adapter.
- **Writing.** `principle-names-first` when writing anything a person reads.
- **Auditing others.** `principle-write-nothing-unasked` when a loop skill reviews someone's project.

**Reply:** the first line names the three answers, e.g. "Interactive · feature + project
schema-change · closes with landing", then the todos.
