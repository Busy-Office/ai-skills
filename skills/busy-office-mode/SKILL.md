---
name: busy-office-mode
description: "Use when a task touches more than one file, changes something others call or stored data, involves a design choice, or is a bug of unknown cause. Opens the matching playbook's steps as todos and indexes every skill. Not for a task one skill already fits (understand, blast-radius, review)."
---

# Busy Office mode

Answer three questions, open the playbooks they point to as todos, and work through them. A request
naming one job ("why is X", "how does Y work", "review this") goes straight to that skill.

## Route

1. **How is it run?** Interactive unless told otherwise. `goal-run` when the user is away and the
   goal has milestones. `loop-tick` for one unattended, scheduled run. `factory-slice` when a
   coordinator hands you one slice with a six-field brief and nobody to ask.
2. **What kind of work is it?** One of `feature`, `bug-fix`, `perf-issue`, `refactor`,
   `investigation`, `prototype`, `grill`, `authoring-a-skill`, or a project playbook whose
   `when:` line matches the request (a plugin's release steps live there). Add every project playbook that extends the one
   you chose. Two fit → take the one whose deliverable the user asked for. Multi-step work that none
   fits → `figure-it-out`.
3. **What closes it?** `landing`, `milestone-close`, `pause-safely` or `session-pickup`. Do not
   choose one up front: the work playbook or the run mode calls it at a set point. Pause and pickup
   also run whenever the user asks for them.

The bundled playbooks are `playbooks/<name>.md` next to this file. A repository keeps its own in
`.agents/playbooks/`, or in `.agents/local/playbooks/` once it is synced (its
`.agents/vendor/` then holds a read-only copy of these); read [references/project-playbooks.md](references/project-playbooks.md)
before applying one.

Only this skill and the shortcuts `understand`, `blast-radius`, `review` and `retro` load on their
own. Every other skill named here is run by hand (disable-model-invocation): read it from
`../<name>/SKILL.md` next to this skill's folder, or the user types `/busy-office:<name>`. A name
`<skill>#<part>` is one part of a skill: its file is listed in that skill's table
(`../<skill>/references/<part>.md`, `../<skill>/<part>/MODE.md`, or a `## <part>` section).

Open todos whose first items are the playbooks' steps, in order, each naming the skill it calls.
With no todo tool, use a numbered list in the reply. A step you decide to skip stays on the list as
`skip: <reason>`.

## How to work

- **Deciding:** `decision#decide-at-the-right-level`.
- **Agents:** brief and tier each one through `orchestrate#agents`. Every round, fix or retry, gets a
  new agent with the whole brief; stop an abandoned agent before starting its replacement. No
  independent reviewer could run → the review gate stays closed (`principles-verify#fresh-reviewer`).
- **The reply:** the answer first, in one line (`principles-output#names-first`). Grade each claim in the
  sentence that makes it, and never hand the user a check you could run yourself
  (`principles-verify#prove-it-works`). Link only what you made or read in this session.

## Skills

| layer | skill: what it is for |
|---|---|
| 1 Entry | `busy-office-mode`: this router · `understand`: how a part works (`understand#how`) and why it is that way (`understand#why`), traced to `file:line` and history · `blast-radius`: what a change breaks outside its diff · `review`: fresh reviewers judge work against the goal, by lens; its no-comments pre-pass strips comments and fixes what they excused (`review#no-comments`) · `retro`: lessons from a session or a period, each tied to a moment |
| 2 Playbooks | `playbooks/<name>.md` next to this file: run modes, work playbooks and close playbooks (Route above), with named slots a repository can override ([references/project-playbooks.md](references/project-playbooks.md)) |
| 3a Tools | `in-your-own-words`: say back goal, problem, assumptions and scope before building · `functional-design`: one page of rules with ids, each settled from its source and cited by a test · `backlog`: the project's purpose (`backlog#intent`) and what to work on next (`backlog#queue`) · `orchestrate`: staff and brief agents (`orchestrate#agents`), the shape of a multi-agent run (`orchestrate#graph`), a multi-model bake-off (`orchestrate#arena`) · `branch-and-land`: branches, worktrees and releases for a single-writer repository · `containers`: databases and services for development and tests · `write-docs`: docs, decision records and diagrams, one truth per fact · `progress-dashboard`: one page answering "where are we" · `app-verify`: a project skill that proves a change in the running app · `security`: threat model and security controls, each proved by a refusal test or probe · `harness`: design or audit the repository's agent harness (commands, gate budgets, isolation, verify, rules) and prove each gate with a planted bug |
| 3b Principles | `principles-verify`, `principles-design`, `principles-control`, `principles-output`: the shared rules, one short file each (below) |
| 4 Reflect | `retro` (above) · `correct`: make a repeated mistake impossible · `tidy-skills`: one verdict per skill across a library · `user-prefs`: run by the user; a "How I work" section for their global instructions |
| 5 Decision | `decision`: who decides what, how a disagreement is settled, `decisions.tsv` and lean decision records, which scope wins, and when rounds stop |
| Optional | `loop-audit`, on request: a loop's design (`loop-audit#doctor`), its cost (`loop-audit#economist`), its map (`loop-audit#atlas`); hand-offs in [references/loop-family.md](references/loop-family.md) · a second opinion, if one is installed: a cheap typed verdict at a decision point (`decision#second-opinion`; the companion plugin busy-office-jev provides one) |

## Principles

Read a rule when its "Apply when" fires (each pack's table lists them), and name it in the reply
where it changed a decision.

- **Verify** (`principles-verify`): `principles-verify#prove-it-works`,
  `principles-verify#fresh-reviewer`, `principles-verify#test-behavior-not-implementation`,
  `principles-verify#fix-root-causes`, `principles-verify#attack-the-premise`,
  `principles-verify#explain-the-number`. Security controls: `security`, every control proved by
  a negative test.
- **Design** (`principles-design`): `principles-design#subtract-before-you-add`,
  `principles-design#model-the-domain`, `principles-design#boundary-discipline`,
  `principles-design#make-operations-idempotent`, `principles-design#evolve-without-breaking`,
  `principles-design#separate-before-serializing`.
- **Control** (`principles-control`): `principles-control#guard-the-machine`,
  `principles-control#guard-the-context-window`, `principles-control#standard-first`.
- **Output** (`principles-output`): `principles-output#names-first`,
  `principles-output#write-nothing-unasked`, `principles-output#encode-lessons-in-structure`.
- **Deciding** (`decision`): `decision#decide-at-the-right-level`, `decision#stop-on-a-rule`.

**Reply:** a first line with the three answers, e.g. "Interactive · feature + project schema-change
· closes with landing", then the todos.
