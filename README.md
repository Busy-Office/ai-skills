# busy-office ai-skills

Skills for agentic coding in [Claude Code](https://claude.com/claude-code), written for any
project. Each skill sits in `skills/<name>/`: a `SKILL.md`, the scripts it runs, its reference
pages, and fixtures that double as regression tests. A skill with modes keeps each mode in a folder
of its own (`skills/<name>/<mode>/MODE.md` with its scripts beside it). MIT licensed.

## How the pieces fit

```
a task that spans files, a design choice, or a bug of unknown cause
  → busy-office-mode      asks three questions and opens a playbook's steps as todos
  → how is it run?        interactive · goal-run · loop-tick · factory-slice
  → what kind of work?    feature · bug-fix · perf-issue · refactor · investigation · prototype
                          grill · authoring-a-skill
                          figure-it-out · a repository's own playbook (its `when:` matches)
  → what closes it?       landing · milestone-close · pause-safely · session-pickup
  → tool skills           each does one job, by layer (table below)
  → principle packs       principles-verify · -design · -control · -output: each shared rule, once
  → decision              who decides, how it is settled, where it is recorded, when rounds stop
```

- **Playbooks** are plain files in
  [`skills/busy-office-mode/playbooks/`](skills/busy-office-mode/playbooks/): a stance line,
  numbered steps that name the skill each one calls, and a reply line. They name no project;
  where a repository has a step of its own (a land script, an explain page) the playbook says
  "the repository's own step, if it has one".
- **A repository extends a playbook** with a file in its own `.agents/playbooks/`. The file's
  frontmatter has `when:` (the requests it serves) and, optionally, `extends: <playbook>`; each
  change names a slot (`slot: @verify`) or quotes the bundled step it changes. `scripts/check-playbooks.mjs` in the mode reports a
  quote that a newer plugin version no longer contains. The rules are in
  [`references/project-playbooks.md`](skills/busy-office-mode/references/project-playbooks.md).
- **Principles** are short rule files in four packs: when to apply, the rule, why, and the sign
  you skipped it. A skill that relies on one names it as `<pack>#<rule>` instead of repeating it.

Changes per version: [CHANGELOG.md](CHANGELOG.md).

## Install

The repository is a Claude Code plugin named `busy-office`. Installing it gives you every skill,
namespaced as `busy-office:<skill>`, so nothing collides with other skills of the same name.

```
/plugin marketplace add Busy-Office/ai-skills
/plugin install busy-office@busy-office-ai-skills
```

Only `busy-office-mode` and its shortcuts (`understand`, `blast-radius`, `review`, `retro`) load
from their descriptions; they name every other skill, which Claude then reads. To run one
yourself, type it: `/busy-office:progress-dashboard`, or with a mode: `/busy-office:loop-audit doctor`.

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

Skills point at the principle packs and `decision` they rely on and at `busy-office-mode` for
playbooks and the loop hand-off map; symlink those as well, or the pointers lead nowhere. Where the plugin is installed,
do not symlink from a clone: the link silently overrides the released copy.

## Global and local: a repository without the plugin

A sandboxed or factory repository may not have the plugin installed. `scripts/sync.mjs` gives it a
pinned, read-only copy and keeps its own rules apart:

```
node scripts/sync.mjs sync <repo> --profile factory    # or interactive
node scripts/sync.mjs check-sync <repo>                # in the repository's own gate
node scripts/sync.mjs promote <repo> <lesson-id>       # stage a local lesson for the shared skills
node .agents/vendor/check-sync.mjs                     # inside the repository, with no plugin at all
```

- `.agents/skill-lock.json` pins the plugin version, the profile, the playbooks and a SHA-256 per
  vendored file.
- `.agents/vendor/` is generated and read-only: `working-rules.md` (every shared rule in a few
  lines, no plugin links), the profile's playbooks, and `check-sync.mjs`, a zero-dependency copy of
  the checker the repository runs in its own gate without the plugin (it is in the lock too, so an
  edit to it is caught). `check-sync` fails on a hand edit, a stray
  file, a raw `busy-office:` link anywhere under `.agents/`, or a local slot no playbook has.
- `.agents/local/` is the repository's own and never touched: `playbooks/` (extending the vendored
  ones by slot), `feedback.jsonl` (the `retro` and `correct` ledger) and `privacy-deny.txt` (names
  and table prefixes that must never leave it).
- `promote` reads one confirmed, generic ledger row, runs `evals/privacy-scan.mjs` on it and prints
  a candidate report; it writes nothing into the plugin.

## Skills

### Entry (load on their own)

| skill | what it is for |
|---|---|
| [busy-office-mode](skills/busy-office-mode/SKILL.md) | Routes a multi-file task, a design choice or a bug of unknown cause to a playbook, opens its steps as todos, and indexes every skill |
| [understand](skills/understand/SKILL.md) | How part of a codebase works (overview, key parts, flow, locations, gotchas, traced to `file:line`), and why it is that way (git history and decision records, with the sources that came up empty) |
| [blast-radius](skills/blast-radius/SKILL.md) | What a change breaks outside its diff, with the one fact its safety rests on proven by running code |
| [review](skills/review/SKILL.md) | Fresh reviewers on another model family judge a diff, plan or report against the goal, by lens; sealed tests stay sealed; its no-comments pre-pass strips comments and fixes what they excused |
| [retro](skills/retro/SKILL.md) | Lessons from a session, milestone or date range, each tied to a moment and routed to where it belongs; proposes only |

### Run by hand, by layer

| layer | skill | what it is for |
|---|---|---|
| Tools | [in-your-own-words](skills/in-your-own-words/SKILL.md) | You run it: says back your goal, the problem, its assumptions and what is out of scope, before anything is built |
| | [functional-design](skills/functional-design/SKILL.md) | One page per batch of new behavior: rules with ids, each settled, default or open, each cited by a test |
| | [backlog](skills/backlog/SKILL.md) | `intent`: scores the project's purpose document and drafts a sharper one · `queue`: ranks the queue against written intent, splits lanes, sharpens the top |
| | [orchestrate](skills/orchestrate/SKILL.md) | `agents`: model, effort and brief per job · `graph`: a multi-agent workflow as a graph, with a Workflow-script lint · `arena`: builders on different model families race, blind judges pick, the winner may take a graft |
| | [branch-and-land](skills/branch-and-land/SKILL.md) | Trunk-based branches, worktrees and release tags for a repository with one writer |
| | [containers](skills/containers/SKILL.md) | Starts and cleans up development and test containers on the installed runtime (Docker, Podman or one you name); checks disk first |
| | [write-docs](skills/write-docs/SKILL.md) | Docs, decision records and diagrams: one truth per fact, records superseded not deleted, every drawn box cites its source |
| | [progress-dashboard](skills/progress-dashboard/SKILL.md) | One page on where a project stands and what waits on people, from the records it already keeps |
| | [app-verify](skills/app-verify/SKILL.md) | Writes and keeps a project skill that starts the real app, drives it and reads the result |
| | [harness](skills/harness/SKILL.md) | Designs or audits the agent harness: agent-friendly commands, two-tier gate budgets, isolation, real-app verify, rules that hold, and planted bugs every gate must catch |
| | [security](skills/security/SKILL.md) | A one-page threat model, then each control proved by a refusal test or probe: auth and AI agents, database and tenants, crypto and post-quantum readiness, infrastructure |
| Reflect | [correct](skills/correct/SKILL.md) | Turns a mistake agents repeat into a check, proven to fail on a real past instance |
| | [tidy-skills](skills/tidy-skills/SKILL.md) | Reviews a skill library as a whole (usage, trigger collisions, duplicate rules) and gives one verdict per skill |
| | [user-prefs](skills/user-prefs/SKILL.md) | You run it: drafts a "How I work" section for your global `CLAUDE.md` from how you decide |
| Decision | [decision](skills/decision/SKILL.md) | Who decides what, how a disagreement is settled, an append-only `decisions.tsv` and lean decision records, which scope wins, and when rounds stop |
| Optional | [loop-audit](skills/loop-audit/SKILL.md) | `doctor`: reviews, scores and (on request) sets up a scheduled loop's design · `economist`: what its runs cost and shipped, and what every session loads at start · `atlas`: the loop as one animated page, its agents as cards |
| | second opinion | Optional: any adapter that answers the [second-opinion contract](skills/decision/references/second-opinion.md); the companion plugin `busy-office-jev` is one |

### Principle packs

| pack | rules |
|---|---|
| [principles-verify](skills/principles-verify/SKILL.md) | prove-it-works · fresh-reviewer · test-behavior-not-implementation · fix-root-causes · attack-the-premise · explain-the-number |
| [principles-design](skills/principles-design/SKILL.md) | subtract-before-you-add · model-the-domain · boundary-discipline · make-operations-idempotent · evolve-without-breaking · separate-before-serializing |
| [principles-control](skills/principles-control/SKILL.md) | guard-the-machine · guard-the-context-window · standard-first |
| [principles-output](skills/principles-output/SKILL.md) | names-first · write-nothing-unasked · encode-lessons-in-structure |

Each pack's `SKILL.md` lists when each rule applies; `decision` holds decide-at-the-right-level and
stop-on-a-rule.

## What the skills touch

A review is read-only: it reads your repository, runs none of its commands, and writes its report
to the scratchpad or a private claude.ai page. Some skills go further, and say so first:

- **Write to your repository, only when you ask, with the diff shown first:** `backlog#queue` (the queue
  file), `backlog#intent` (the intent file and the line that points at it), `loop-audit#doctor` (its
  fixes, and the loop's rules in setup mode), `loop-audit#economist` (its prescriptions and preamble
  cuts), `branch-and-land` (git rules in `AGENTS.md` or `CLAUDE.md`, and branch protection during setup),
  `orchestrate#graph` (a Workflow script, run only if you say so), `correct` (code, checks and
  tests; it never pushes), and `review#no-comments` (deletes comments on the work branch and fixes the
  code they excused; the step before a review, never part of it).
- **`progress-dashboard`** runs a manifest's `refresh` command only after you agree to it.
- **`blast-radius`** writes a small proof script in the scratchpad and runs it against your code.
- **A second-opinion adapter** such as `busy-office-jev` sends what you allow to an outside service.
  It is a separate plugin and does nothing until you install it, give it a key and allow a repository.
- **`retro`** writes outside any repository: on your yes, it appends each lesson about you to
  `~/.claude/retro-lessons.md`, which `user-prefs` reads.
- **`user-prefs`** writes outside any repository: a section in your global `~/.claude/CLAUDE.md`,
  only after you approve the diff. The rules it writes have sessions append to a local decision log
  that never leaves your machine.

## Loops: where to start

Three `loop-audit` modes audit an autonomous loop, and `backlog#queue` and `backlog#intent` serve any project as well
as a loop. Their hand-offs live in one map:
[`references/loop-family.md`](skills/busy-office-mode/references/loop-family.md).
`orchestrate#graph` looks inside one run rather than at the loop around runs, and a second opinion
(`decision#second-opinion`) can answer at a loop's fixed points when one is installed.

**A loop with a couple of weeks of history:** start with `/busy-office:loop-audit economist`. It names
the binding constraint and the skill to run next.

**A new loop, or no transcripts yet:** start on the input side with `backlog#intent`, `backlog#queue`,
then `loop-audit#doctor`.

| skill | needs | without it |
|---|---|---|
| loop-audit#economist | session transcripts, about 20 ticks or 14 days | budget dimensions read `NOT MEASURED`; effectiveness and convergence still come from git |
| loop-audit#economist, preamble step | a tick count | reports per tick only and says the window total is unknown |
| loop-audit#atlas | transcripts | the deck draws from agent definitions; every card reads `not observed` |
| the other skills | files only | — |

Nothing degrades silently: each skill says which numbers it could not see.

## Showcase

Generated from illustrative data, never a real project.

![Progress dashboard: headline verdict, waiting on humans by owner, phase rows](docs/showcase/progress-dashboard.png)
![loop-audit#doctor: one-tick diagram, files by role, health score](docs/showcase/loop-doctor.png)
![loop-audit#economist: tokens per commit, the crew with a vacant verifier, six scored dimensions](docs/showcase/loop-economist.png)
![Preamble report: per-tick and per-window cost, every loaded file, the cuts](docs/showcase/preamble.png)
![backlog#queue: ranked lane with reasons, items leaving the queue, sharpened rewrites](docs/showcase/requeue.png)
![backlog#intent: where purpose is stated, six scores, untraced items, a draft intent](docs/showcase/sharpen-intent.png)
![loop-audit#atlas: the flow with its evidence, then the crew as cards](docs/showcase/loop-atlas.png)
![loop-audit#atlas animation: one item travels through the loop](docs/showcase/loop-atlas.gif)

## Optional companion: busy-office-jev

Skills may ask a cheap, typed second opinion at a decision point through one adapter contract
([`second-opinion`](skills/decision/references/second-opinion.md)); every skill works without one.
The marketplace's second plugin, `busy-office-jev`, provides one through jev-ai.pro. Its install,
settings, what leaves your machine and the files it keeps are in
[its README](plugins/busy-office-jev/README.md):

```
/plugin install busy-office-jev@busy-office-ai-skills
```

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
- Prose rules are the opposite: a rule two skills need lives once, in a principle pack, and the
  others name it as `<pack>#<rule>`.
- A skill that cannot reliably produce a correct artifact does not ship, however sound its design.
  The record of one removed skill is in [`docs/decommissioned/`](docs/decommissioned/).
- Every skill that writes a report is graded by a gauntlet: a bar of measurable criteria
  (`skills/<skill>/evals/gauntlet/BAR.md`, or `skills/<skill>/<mode>/evals/gauntlet/BAR.md`), a
  mechanical pre-check (`node evals/bar-check.mjs <skill or skill#mode> <artifact.md>`, self-tested on pass and fail fixtures), planted
  cases where it runs on a fixture, and one shared blind critic ([`evals/CRITIC.md`](evals/CRITIC.md))
  in a fresh context. Rounds go in each skill's `ROUNDS.md`, failures included; three rounds is the
  budget, and fixes go into the skill, never into the artifact by hand.
- Showcase images are generated from `docs/showcase/pages/*.html` by one self-contained script:
  `uv run scripts/showcase.py [page] [--gif page]`.
- Checks and the release steps are in [`AGENTS.md`](AGENTS.md).

## License

[MIT](LICENSE) © 2026 Busy Office. `user-prefs`, `correct` and `blast-radius` are adapted from
MIT-licensed pstack, and the mode, playbook and principle structure follows it; credits and the
upstream license are in [NOTICE.md](NOTICE.md).
