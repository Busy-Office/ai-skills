---
name: start
description: "Use when a task touches more than one file; touches auth, permissions, money, secrets, crypto or tenant data; changes something others call or stored data; involves a design choice; or is a bug of unknown cause. Opens the matching playbook's steps as todos and indexes every skill. Not for a task one skill already fits (explain, check-impact, review, lessons-learned)."
---

# Start

Answer three questions, open the playbooks they point to as todos, and work through them. A request
naming one job ("why is X", "how does Y work", "review this") goes straight to that skill.

## Route

**First, is the goal clear?** If the goal or its done check is unclear, run `in-your-own-words` and
wait for the correction before routing.

1. **How is it run?** Interactive unless told otherwise. `goal-run` when the user is away and the
   goal has milestones. `loop-tick` for one unattended, scheduled run. `factory-slice` when a
   coordinator hands you one slice with a six-field brief and nobody to ask. Several independent
   items → fan out with `run-agents#workflow`, one `factory-slice` per worker, then stack
   `landing`; competing designs for one costly pick → `run-agents#bakeoff`.
2. **What kind of work is it?** One focused tool job goes straight to its skill, with no work
   playbook: `check-security`, `check-tooling`, `prioritize`, `show-status`, `manage-git`,
   `run-containers`, `verify-app`, `design-ui`, `manage-knowledge`, `fix-for-good`, `tidy-skills`,
   `how-i-work` or `decide`.
   Otherwise one of `feature`, `bug-fix`, `perf-issue`, `refactor`,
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
before applying one. In a synced repository, compare `.agents/skill-lock.json`'s version with this
plugin's and, only when it is behind, say so in one quiet line (`scripts/sync.mjs sync` updates it).

Only this skill and the shortcuts `explain`, `check-impact`, `review` and `lessons-learned` load on their
own. Every other skill named here is run by hand (disable-model-invocation): read it from
`../<name>/SKILL.md` next to this skill's folder, or the user types `/busy-office:<name>`. A name
`<skill>#<part>` is one part of a skill: its file is listed in that skill's table
(`../<skill>/references/<part>.md`, `../<skill>/<part>/MODE.md`, or a `## <part>` section).

Open todos whose first items are the playbooks' steps, in order, each naming the skill it calls.
With no todo tool, use a numbered list in the reply. A step you decide to skip stays on the list as
`skip: <reason>`.

## How to work

- **Deciding:** `decide#decide-at-the-right-level`.
- **Agents:** brief and tier each one through `run-agents#brief`. Every round, fix or retry, gets a
  new agent with the whole brief; stop an abandoned agent before starting its replacement. No
  independent reviewer could run → the review gate stays closed (`rules#fresh-reviewer`).
- **The reply:** the answer first, in one line (`rules#names-first`). Grade each claim in the
  sentence that makes it, and never hand the user a check you could run yourself
  (`rules#prove-it-works`). Link only what you made or read in this session.

## Skills

| layer | skill: what it is for |
|---|---|
| 1 Entry | `start`: this router · `explain`: how a part works (`explain#how`) and why it is that way (`explain#why`), traced to `file:line` and history · `check-impact`: what a change breaks outside its diff · `review`: fresh reviewers judge work against the goal, by lens; its no-comments pre-pass strips comments and fixes what they excused (`review#no-comments`) · `lessons-learned`: lessons from a session or a period, each tied to a moment |
| 2 Playbooks | `playbooks/<name>.md` next to this file: run modes, work playbooks and close playbooks (Route above), with named slots a repository can override ([references/project-playbooks.md](references/project-playbooks.md)) |
| 3a Tools | `in-your-own-words`: say back goal, problem, assumptions and scope before building · `write-spec`: one page of rules with ids, each settled from its source and cited by a test · `prioritize`: the project's purpose (`prioritize#purpose`) and what to work on next (`prioritize#next`) · `run-agents`: staff and brief agents (`run-agents#brief`), the shape of a multi-agent run (`run-agents#workflow`), a multi-model bake-off (`run-agents#bakeoff`) · `manage-git`: branches, worktrees and releases, one worktree or several landing one at a time · `run-containers`: databases and services for development and tests · `write-docs`: docs, decision records and diagrams, one truth per fact · `show-status`: one page answering "where are we" · `verify-app`: a project skill that proves a change in the running app · `design-ui`: a project's UI contract, screens built on it, and a script that finds drift · `check-security`: threat model and security controls, each proved by a refusal test or probe · `check-tooling`: design or audit the repository's agent harness (commands, gate budgets, isolation, verify, rules) and prove each gate with a planted bug, plus what runs cost (`check-tooling#cost`) · `manage-knowledge`: look up business and ERP knowledge cards with a trust level (`manage-knowledge#find`), mount their repositories, write and audit cards |
| 3b Rules | `rules`: the shared rules, one short file each, named `rules#<rule>` (below) |
| 4 Reflect | `lessons-learned` (above) · `fix-for-good`: make a repeated mistake impossible · `tidy-skills`: one verdict per skill across a library · `how-i-work`: run by the user; a "How I work" section for their global instructions |
| 5 Decision | `decide`: who decides what, how a disagreement is settled, `decisions.tsv` and lean decision records, which scope wins, and when rounds stop |
| Optional | a second opinion, if one is installed: a cheap typed verdict at a decision point (`decide#second-opinion`; the companion plugin busy-office-jev provides one) |

## Shared rules

Read a rule when its "Apply when" fires (the `rules` table lists them), and name it in the reply
where it changed a decision.

- **Verify:** `rules#prove-it-works`,
  `rules#fresh-reviewer`, `rules#test-behavior-not-implementation`,
  `rules#fix-root-causes`, `rules#attack-the-premise`,
  `rules#explain-the-number`. Security controls: `check-security`, every control proved by
  a negative test.
- **Design:** `rules#subtract-before-you-add`,
  `rules#model-the-domain`, `rules#boundary-discipline`,
  `rules#make-operations-idempotent`, `rules#evolve-without-breaking`,
  `rules#separate-before-serializing`.
- **Control:** `rules#guard-the-machine`,
  `rules#guard-the-context-window`, `rules#standard-first`.
- **Output:** `rules#names-first`,
  `rules#write-nothing-unasked`, `rules#encode-lessons-in-structure`.
- **Deciding** (`decide`): `decide#decide-at-the-right-level`, `decide#stop-on-a-rule`.

**Reply:** a first line with the three answers, e.g. "Interactive · feature + project schema-change
· closes with landing", then the todos.
