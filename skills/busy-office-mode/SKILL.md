---
name: busy-office-mode
description: "Routes a task by three questions — how it is run (interactive, goal run, loop tick), what kind of work it is (feature, bug fix, refactor, investigation, prototype, grill, study before asking, plugin release, authoring a skill, figure it out, or a project playbook) and what closes it (landing, milestone close, pause, pickup) — opens the playbooks' steps as todos, and indexes every busy-office skill and principle by layer. Use when a task touches more than one file, changes something others call or stored data, involves a design choice, or is a bug whose cause is not known. Otherwise work directly. When the intent is already specific (why is X, how does Y work, review this), enter that skill directly."
---

# Busy Office mode

Answer three questions, open the playbooks they name as todos, then work them.

**Enter** when a task touches more than one file, changes something others call or stored data,
involves a design choice, or is a bug whose cause is not known. Otherwise work directly. When the
intent is already specific ("why is X", "review this", "how does Y work"), enter that skill directly.

## Route

1. **How is it run?** Interactive, the default. `goal-run` when the owner is away and the goal has
   milestones. `loop-tick` for one unattended scheduled run.
2. **What kind of work?** One of `feature`, `bug-fix`, `perf-issue`, `refactor`, `investigation`,
   `prototype`, `grill`, `study-before-asking`, `plugin-release`, `authoring-a-skill`, or a project
   playbook whose `when:` matches, plus any project playbook that extends the one you picked.
   Multi-step work none fits → `figure-it-out`. Two fit → the one
   naming the deliverable the user asked for.
3. **What closes it?** `landing`, `milestone-close`, `pause-safely`, `session-pickup`. Never picked
   at the start: the work playbook or the run mode calls them at fixed points. Pause and pickup also
   run on the user's explicit request.

The first line of the reply names all three, e.g. "Interactive · feature + project
schema-change · closes with landing". The files are `playbooks/<name>.md` beside this
skill. A repository's own playbooks are in `.agents/playbooks/`; read
[references/project-playbooks.md](references/project-playbooks.md) before applying one.

Open todos whose first items are the playbooks' steps, in order, each naming the skill it calls. No
todo tool → a numbered list in the reply. A step you choose not to do stays listed as
`skip: <reason>`.

## Skills by layer

| layer | skills |
|---|---|
| Routing | `busy-office-mode` (this skill) |
| Intent and planning | `in-your-own-words`, `sharpen-intent`, `requeue` |
| Understanding | `busy-office:how`, `busy-office:why`, `busy-office:blast-radius` |
| Quality | `busy-office:review`, `busy-office:no-comments` (before a review, or a comment that narrates or excuses), `make-verify-skill` (no scripted way to prove a change in the running app), `improve-until-done` (work in rounds) |
| Learning | `busy-office:correct` (the same mistake a second time) |
| Delegation | `deploy-agents` (every spawn and brief), `graph-engineer` (the shape of one multi-agent run) |
| Context and cost | `wake-weight` |
| Loop audits | `loop-doctor`, `loop-economist`, `loop-atlas`: read [references/loop-family.md](references/loop-family.md) when a loop question comes up |
| Delivery | `solo-flow` (branches, worktrees, release tags) |
| Status | `progress-dashboard` ("where are we") |
| Runtime and integrations | `jev`, if installed (a cheap second opinion at a decision point) |
| Setup, run by the user only | `busy-office:automate-me` |

## Principles

Load one when its "apply when" fires. Name it in the reply where it changed a decision.

- **Verifying.** `principle-prove-it-works` before saying done or citing a claim. `principle-fresh-reviewer`
  when work is about to be judged. `principle-test-behaviour-not-implementation` when writing or keeping a
  test. `principle-fix-root-causes` when fixing a defect. `principle-attack-the-premise` when two fixes on
  one premise failed the same check. `principle-explain-the-number` before trusting a measured number.
- **Deciding.** `principle-decide-at-the-right-level` before asking the user or deciding for them.
  `principle-standard-first` when a law, standard or major product may settle a rule.
  `principle-stop-on-a-rule` when work goes in rounds or retries.
- **Delegation and machine.** `principle-guard-the-machine` before spawning agents or running a suite.
  `principle-guard-the-context-window` when a task needs wide reading.
- **Design.** `principle-subtract-before-you-add` when sizing a change or tempted to add.
  `principle-make-operations-idempotent` when a step can be retried or interrupted.
  `principle-encode-lessons-in-structure` when a correction happens a second time.
  `principle-model-the-domain` when logic holds state or branches on a value's shape.
  `principle-boundary-discipline` when writing validation, parsing, errors or an adapter.
- **Writing.** `principle-names-first` when writing anything a person reads.
- **Auditing others.** `principle-write-nothing-unasked` when a loop skill reviews someone's project.

## Autonomy

- **Just do it:** reversible work, local and on a work branch, reported after.
- **Always stop and ask:** anything irreversible (a push to a shared branch, a deploy, deleting
  data, a message to someone outside), and the reserved kinds in `principle-decide-at-the-right-level`.
- **"Keep going", "run until done", "I'm away":** keep going; questions wait in one list.

## Subagents

Brief and tier every agent with `deploy-agents`. A fresh agent per round, fix or retry, given the
whole brief again. Stop an abandoned agent before starting its replacement. A review gate stays
closed when no independent reviewer could run: say which is missing, and never count your own
review or a green suite in its place (`principle-fresh-reviewer`).

## Writing the reply

- The answer first, in one line; detail under it.
- Short sentences, plain words before codes (`principle-names-first`).
- Every claim carries its grade in the same sentence: Ran, Read or Inferred
  (`principle-prove-it-works`). Never hand the user a check you could run.
- Link only what you made or read this session.
