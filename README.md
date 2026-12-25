# busy-office ai-skills

Skills for agentic coding in [Claude Code](https://claude.com/claude-code), written for any
project. Each skill sits in `skills/<name>/`: a `SKILL.md`, the scripts it runs, its reference
pages, and fixtures that double as regression tests. MIT licensed.

## How the pieces fit

```
a task that spans files, a design choice, or a bug of unknown cause
  → busy-office-mode      asks three questions and opens a playbook's steps as todos
  → how is it run?        interactive · goal-run · loop-tick
  → what kind of work?    feature · bug-fix · perf-issue · refactor · investigation · prototype
                          grill · authoring-a-skill
                          figure-it-out · a repository's own playbook (its `when:` matches)
  → what closes it?       landing · milestone-close · pause-safely · session-pickup
  → tool skills           each does one job, by layer (table below)
  → principles            principle-*: each shared rule, written once
```

- **Playbooks** are plain files in
  [`skills/busy-office-mode/playbooks/`](skills/busy-office-mode/playbooks/): a stance line,
  numbered steps that name the skill each one calls, and a reply line. They name no project;
  where a repository has a step of its own (a land script, an explain page) the playbook says
  "the repository's own step, if it has one".
- **A repository extends a playbook** with a file in its own `.agents/playbooks/`. The file's
  frontmatter has `when:` (the requests it serves) and, optionally, `extends: <playbook>`; each
  change quotes the bundled step it changes. `scripts/check-playbooks.mjs` in the mode reports a
  quote that a newer plugin version no longer contains. The rules are in
  [`references/project-playbooks.md`](skills/busy-office-mode/references/project-playbooks.md).
- **Principles** are short skills: when to apply, the rule, why, and the sign you skipped it. A
  skill that relies on one names it instead of repeating it.

Changes per version: [CHANGELOG.md](CHANGELOG.md).

## Install

The repository is a Claude Code plugin named `busy-office`. Installing it gives you every skill,
namespaced as `busy-office:<skill>`, so nothing collides with other skills of the same name.

```
/plugin marketplace add Busy-Office/ai-skills
/plugin install busy-office@busy-office-ai-skills
```

Only `busy-office-mode` and its shortcuts (`how`, `why`, `blast-radius`, `review`, `retro`) load
from their descriptions; they name every other skill, which Claude then reads. To run one
yourself, type it: `/busy-office:progress-dashboard`.

**Update.** The marketplace listing is cached; refresh it first:

```
/plugin marketplace update busy-office-ai-skills
/plugin update busy-office
```

**Without the plugin.** Clone the repository and symlink the skills you want:

```bash
git clone https://github.com/Busy-Office/ai-skills.git ~/Projects/ai-skills
ln -s ~/Projects/ai-skills/skills/progress-dashboard ~/.claude/skills/progress-dashboard
```

Skills point at the principles they rely on and at `busy-office-mode` for playbooks and the loop
hand-off map; symlink those as well, or the pointers lead nowhere. Where the plugin is installed,
do not symlink from a clone: the link silently overrides the released copy.

## Skills

### Router

| skill | what it is for |
|---|---|
| [busy-office-mode](skills/busy-office-mode/SKILL.md) | Routes a multi-file task, a design choice or a bug of unknown cause to a playbook, opens its steps as todos, and indexes every skill |

### Tool skills, by layer

| layer | skill | what it is for |
|---|---|---|
| Plan | [in-your-own-words](skills/in-your-own-words/SKILL.md) | You run it: says back your goal, the problem, its assumptions and what is out of scope, before anything is built |
| | [sharpen-intent](skills/sharpen-intent/SKILL.md) | Scores the project's purpose document, checks the backlog traces to it, drafts a sharper one |
| | [requeue](skills/requeue/SKILL.md) | Ranks the queue against written intent, splits lanes, and sharpens the items at the top |
| | [functional-design](skills/functional-design/SKILL.md) | One page per batch of new behavior: rules with ids, each settled, default or open, each cited by a test |
| Understand | [how](skills/how/SKILL.md) | How part of a codebase works: overview, key parts, flow, locations and gotchas, traced to `file:line` |
| | [why](skills/why/SKILL.md) | Why it is that way, from git history and decision records, with the sources that came up empty |
| | [blast-radius](skills/blast-radius/SKILL.md) | What a change breaks outside its diff, with the one fact its safety rests on proven by running code |
| Check the work | [review](skills/review/SKILL.md) | Fresh reviewers judge a diff, plan or report against the goal, by lens (comments, security, over-building, design) |
| | [no-comments](skills/no-comments/SKILL.md) | Before review, an editing agent strips comments outside a short keep list; you fix the code each one excused |
| | [make-verify-skill](skills/make-verify-skill/SKILL.md) | Writes and keeps a project skill that starts the real app, drives it and reads the result |
| Learn | [correct](skills/correct/SKILL.md) | Turns a mistake agents repeat into a check, proven to fail on a real past instance |
| | [retro](skills/retro/SKILL.md) | Lessons from a session, milestone or date range, each tied to a moment and routed to where it belongs; proposes only |
| | [calibrate-skills](skills/calibrate-skills/SKILL.md) | Reviews a skill library as a whole (usage, trigger collisions, duplicate rules) and gives one verdict per skill |
| Delegate | [deploy-agents](skills/deploy-agents/SKILL.md) | Model and effort per job, the brief every agent gets, and a Workflow script for fix rounds |
| | [graph-engineer](skills/graph-engineer/SKILL.md) | Redraws a multi-agent workflow as a graph: fan-out, verifiers, stopping, cost; lints Workflow scripts |
| Delivery | [solo-flow](skills/solo-flow/SKILL.md) | Trunk-based branches, worktrees and release tags for a repository with one writer |
| Write | [write-docs](skills/write-docs/SKILL.md) | Docs, decision records and diagrams: one truth per fact, records superseded not deleted, every drawn box cites its source |
| Status | [progress-dashboard](skills/progress-dashboard/SKILL.md) | One page on where a project stands and what waits on people, from the records it already keeps |
| Loop audits | [loop-doctor](skills/loop-doctor/SKILL.md) | Reviews, scores and (on request) sets up a scheduled autonomous loop's design |
| | [loop-economist](skills/loop-economist/SKILL.md) | What a loop's runs cost and shipped, from transcripts and git, and what every session loads at start |
| | [loop-atlas](skills/loop-atlas/SKILL.md) | The loop as one animated page, and its agents as a deck of cards |
| Runtime | [jev](skills/jev/SKILL.md) | Optional: a fast typed second opinion (PASS / REVIEW / FAIL) from jev-ai.pro at a decision point |
| | [containers](skills/containers/SKILL.md) | Starts and cleans up development and test containers on the installed runtime (Docker, Podman or one you name); checks disk first |
| Setup | [automate-me](skills/automate-me/SKILL.md) | You run it: drafts a "How I work" section for your global `CLAUDE.md` from how you decide |

### Principles

| principle | apply when |
|---|---|
| [principle-prove-it-works](skills/principle-prove-it-works/SKILL.md) | before saying done or passing on a claim: grade it Ran, Read or Inferred |
| [principle-fresh-reviewer](skills/principle-fresh-reviewer/SKILL.md) | work is about to be judged: the judge is not the builder |
| [principle-test-behavior-not-implementation](skills/principle-test-behavior-not-implementation/SKILL.md) | writing or keeping a test |
| [principle-fix-root-causes](skills/principle-fix-root-causes/SKILL.md) | fixing a bug, a failing check or a wrong number |
| [principle-attack-the-premise](skills/principle-attack-the-premise/SKILL.md) | a second fix fails the same check |
| [principle-explain-the-number](skills/principle-explain-the-number/SKILL.md) | before trusting or reporting a measured number |
| [principle-decide-at-the-right-level](skills/principle-decide-at-the-right-level/SKILL.md) | before asking the user, or acting without asking |
| [principle-standard-first](skills/principle-standard-first/SKILL.md) | a law, a standard or established products may settle a rule |
| [principle-stop-on-a-rule](skills/principle-stop-on-a-rule/SKILL.md) | work runs in rounds or retries |
| [principle-guard-the-machine](skills/principle-guard-the-machine/SKILL.md) | before spawning agents or running a full suite |
| [principle-guard-the-context-window](skills/principle-guard-the-context-window/SKILL.md) | a task means reading a lot |
| [principle-subtract-before-you-add](skills/principle-subtract-before-you-add/SKILL.md) | sizing a change, or tempted to add a layer, option or file |
| [principle-make-operations-idempotent](skills/principle-make-operations-idempotent/SKILL.md) | a step may be retried, replayed or interrupted |
| [principle-evolve-without-breaking](skills/principle-evolve-without-breaking/SKILL.md) | a change alters stored data, a published contract or a version number |
| [principle-encode-lessons-in-structure](skills/principle-encode-lessons-in-structure/SKILL.md) | the same correction happens twice |
| [principle-model-the-domain](skills/principle-model-the-domain/SKILL.md) | logic holds state or branches on a value's shape |
| [principle-boundary-discipline](skills/principle-boundary-discipline/SKILL.md) | writing validation, parsing, error handling, an adapter or a call into another module |
| [principle-names-first](skills/principle-names-first/SKILL.md) | writing anything a person reads |
| [principle-write-nothing-unasked](skills/principle-write-nothing-unasked/SKILL.md) | reviewing or auditing someone else's project |

## What the skills touch

A review is read-only: it reads your repository, runs none of its commands, and writes its report
to the scratchpad or a private claude.ai page. Some skills go further, and say so first:

- **Write to your repository, only when you ask, with the diff shown first:** `requeue` (the queue
  file), `sharpen-intent` (the intent file and the line that points at it), `loop-doctor` (its
  fixes, and the loop's rules in setup mode), `loop-economist` (its prescriptions and preamble
  cuts), `solo-flow` (git rules in `AGENTS.md` or `CLAUDE.md`, and branch protection during setup),
  `graph-engineer` (a Workflow script, run only if you say so), `correct` (code, checks and
  tests; it never pushes), and `no-comments` (deletes comments on the work branch and fixes the
  code they excused; the step before a review, never part of it).
- **`progress-dashboard`** runs a manifest's `refresh` command only after you agree to it.
- **`blast-radius`** writes a small proof script in the scratchpad and runs it against your code.
- **`jev`** sends what you allow to an outside service. It does nothing until you give it a key and
  allow a repository.
- **`retro`** writes outside any repository: on your yes, it appends each lesson about you to
  `~/.claude/retro-lessons.md`, which `automate-me` reads.
- **`automate-me`** writes outside any repository: a section in your global `~/.claude/CLAUDE.md`,
  only after you approve the diff. The rules it writes have sessions append to a local decision log
  that never leaves your machine.

## Loops: where to start

Three skills audit an autonomous loop, and `requeue` and `sharpen-intent` serve any project as well
as a loop. Their hand-offs live in one map:
[`references/loop-family.md`](skills/busy-office-mode/references/loop-family.md).
`graph-engineer` looks inside one run rather than at the loop around runs, and `jev` works in any
session.

**A loop with a couple of weeks of history:** start with `/busy-office:loop-economist`. It names
the binding constraint and the skill to run next.

**A new loop, or no transcripts yet:** start on the input side with `sharpen-intent`, `requeue`,
then `loop-doctor`.

| skill | needs | without it |
|---|---|---|
| loop-economist | session transcripts, about 20 ticks or 14 days | budget dimensions read `NOT MEASURED`; effectiveness and convergence still come from git |
| loop-economist, preamble step | a tick count | reports per tick only and says the window total is unknown |
| loop-atlas | transcripts | the deck draws from agent definitions; every card reads `not observed` |
| the other skills | files only | — |

Nothing degrades silently: each skill says which numbers it could not see.

## Showcase

Generated from illustrative data, never a real project.

![Progress dashboard: headline verdict, waiting on humans by owner, phase rows](docs/showcase/progress-dashboard.png)
![loop-doctor: one-tick diagram, files by role, health score](docs/showcase/loop-doctor.png)
![loop-economist: tokens per commit, the crew with a vacant verifier, six scored dimensions](docs/showcase/loop-economist.png)
![Preamble report: per-tick and per-window cost, every loaded file, the cuts](docs/showcase/preamble.png)
![requeue: ranked lane with reasons, items leaving the queue, sharpened rewrites](docs/showcase/requeue.png)
![sharpen-intent: where purpose is stated, six scores, untraced items, a draft intent](docs/showcase/sharpen-intent.png)
![loop-atlas: the flow with its evidence, then the crew as cards](docs/showcase/loop-atlas.png)
![loop-atlas animation: one item travels through the loop](docs/showcase/loop-atlas.gif)

## jev setup

`jev` asks a fast outside model typed questions (yes/no, a choice, a score) and turns the answers
into PASS, REVIEW or FAIL with an action. It recommends; the agent decides. The commands and judges
are in [the skill](skills/jev/SKILL.md); the design and file formats are in
[`docs/jev-design.md`](docs/jev-design.md).

Installing the plugin asks three questions. Change them later with
`/plugin configure busy-office`, then start a new session.

| setting | default | effect |
|---|---|---|
| jev-ai.pro API key | empty | Kept in the system credential store; a startup hook copies it to `~/.config/jev/secrets.env`. Empty: the rest of the plugin works, and the session says jev is not set up. |
| Add jev to your Terminal | on | Links `~/.local/bin/jev` to the plugin and keeps it current after updates. Never replaces a file it did not make. |
| Allow all repos to send to Jev | off | Every repository may send, except those blocked with `jev deny`. Same as `jev allow --all`. |

Unless you allowed all repositories, run `jev allow` in a Terminal inside each repository that may
send. It refuses to run from an agent, shows what goes where, and asks. `jev deny` takes it back;
`jev doctor` checks the setup. Needs Node 22+, macOS or Linux, and Claude Code.

**What leaves your machine:** the state, evidence and questions of the calls you allow, sent to
jev-ai.pro (an independent reseller of TypeSafe's Jev, which may fall back to OpenRouter and keep
run history). `jev web` also sends its question to a search provider. The guards stop mistakes,
not a determined agent: anything running as you can read the key file.

**Files**, all in your home folder (folders 0700, files 0600), so they survive plugin updates:

| file | holds |
|---|---|
| `~/.config/jev/secrets.env` | the API key (`jev forget` deletes it) |
| `~/.config/jev/projects.json` | which repositories may send, and how |
| `~/.local/state/jev/audit/<project>/<YYYY-MM>.jsonl` | one line per call and per outcome; never the state or the key |
| `~/.local/state/jev/cases/<project>/<YYYY-MM>.jsonl` | full sent states, only for repositories allowed with `--keep-cases` |

## Optional: a second brain

Nothing needs one. But several skills produce a series over time (a run review, a weight report, a
queue proposal), and comparing against the last window only works if the last one still exists.
[`docs/second-brain.md`](docs/second-brain.md) suggests one NotebookLM notebook per project for
them. Query a code graph for *where*; ask the notebook for *why*.

## Working on this repository

- A skill detects the *shape* of a project's records rather than depending on its file names.
  Per-project overrides go in `.claude/<skill>.json` in the target repository, documented in the
  skill's `references/`.
- Every parser has a fixture under `fixtures/` and a `--self-test` flag that runs them. Add the
  fixture before the detector.
- Collectors are self-contained so one skill can be symlinked alone, which means shared knowledge
  lives in copies. `node evals/consistency.mjs` checks the copies still agree (worktree and
  `node_modules` exclusion, a loop's own record files), that every skill a file names exists, and
  that every gauntlet is wired.
- Prose rules are the opposite: a rule two skills need lives once, in a principle, and the others
  name it.
- A skill that cannot reliably produce a correct artifact does not ship, however sound its design.
  The record of one removed skill is in [`docs/decommissioned/`](docs/decommissioned/).
- Every skill that writes a report is graded by a gauntlet: a bar of measurable criteria
  (`skills/<skill>/evals/gauntlet/BAR.md`), a mechanical pre-check
  (`node evals/bar-check.mjs <skill> <artifact.md>`, self-tested on pass and fail fixtures), planted
  cases where it runs on a fixture, and one shared blind critic ([`evals/CRITIC.md`](evals/CRITIC.md))
  in a fresh context. Rounds go in each skill's `ROUNDS.md`, failures included; three rounds is the
  budget, and fixes go into the skill, never into the artifact by hand.
- Showcase images are generated from `docs/showcase/pages/*.html` by one self-contained script:
  `uv run scripts/showcase.py [page] [--gif page]`.
- Checks and the release steps are in [`AGENTS.md`](AGENTS.md).

## License

[MIT](LICENSE) © 2026 Busy Office. `automate-me`, `correct` and `blast-radius` are adapted from
MIT-licensed pstack, and the mode, playbook and principle structure follows it; credits and the
upstream license are in [NOTICE.md](NOTICE.md).
