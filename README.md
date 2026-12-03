# busy-office ai-skills

Reusable [Claude Code](https://claude.com/claude-code) skills from Busy Office.
Each skill lives under `skills/<name>/`: a `SKILL.md`, the scripts it needs,
reference docs, and fixtures that double as regression tests. MIT licensed.

## How it fits together

```
a multi-step task
  → busy-office-mode      picks one playbook and writes its steps as todos
  → how it is run         interactive · goal-run · loop-tick
  → the kind of work      feature · bug-fix · perf-issue · refactor · investigation · prototype · grill
                          study-before-asking · plugin-release · authoring-a-skill · figure-it-out
                          · a repository's own playbook (its `when:` matches)
  → what closes it        landing · milestone-close · pause-safely · session-pickup
  → skills by layer       intent: in-your-own-words · sharpen-intent · requeue
                          understanding: how · why · blast-radius
                          quality: review · no-comments · make-verify-skill
                          learning: correct · delegation: deploy-agents · graph-engineer
                          context and cost: wake-weight · delivery: solo-flow
                          status: progress-dashboard · loop audits: loop-doctor ·
                          loop-economist · loop-atlas · runtime: jev (optional)
                          setup, run by you: automate-me
  → principles            principle-* — each shared rule, stated once
```

- **[busy-office-mode](skills/busy-office-mode/SKILL.md)** is the entry point.
  Playbooks are plain files in
  [`skills/busy-office-mode/playbooks/`](skills/busy-office-mode/playbooks/): a
  stance line, numbered steps that name the skills they call, and a reply line.
  They are project-neutral; where a repository has its own step (an
  explain-landing page, a land script) the playbook says so. A repository
  extends a playbook with a file in its own `.agents/playbooks/` whose
  frontmatter says `extends: <name>` and whose changes quote the step they
  change; `scripts/check-playbooks.mjs` in the mode flags a quote a new
  version no longer has.
- **Principles** (`principle-prove-it-works`, `principle-fresh-reviewer`,
  `principle-stop-on-a-rule`, `principle-guard-the-machine`,
  `principle-decide-at-the-right-level`, `principle-names-first`,
  `principle-subtract-before-you-add`, `principle-guard-the-context-window`,
  `principle-encode-lessons-in-structure`, `principle-write-nothing-unasked`,
  `principle-fix-root-causes`, `principle-attack-the-premise`,
  `principle-standard-first`, `principle-test-behaviour-not-implementation`,
  `principle-make-operations-idempotent`, `principle-explain-the-number`,
  `principle-model-the-domain`, `principle-boundary-discipline`)
  are short skills — "Apply when…", the rule, why, the sign you skipped it.
  A skill that needs one names it instead of repeating it.
- **[how](skills/how/SKILL.md)** explains how part of a codebase works from
  parallel explorers; **[why](skills/why/SKILL.md)** finds why it is that way
  from git, the decision log, ADRs, the notebook and the code graph, and lists
  the sources that came up empty; **[review](skills/review/SKILL.md)** has fresh
  reviewers on another model read a diff against the goal and the owner's
  decisions, and sorts findings into Act on · Consider · Noted · Dismissed.

Changes per version are in [CHANGELOG.md](CHANGELOG.md).

## Install

This repo is a Claude Code **plugin** named `busy-office`. Installing it
gives you every skill, namespaced as `busy-office:<skill>` so nothing
collides with built-in or third-party skills of the same name.

```
/plugin marketplace add Busy-Office/ai-skills
/plugin install busy-office@busy-office-ai-skills
```

Claude Code picks a skill up by its description — you rarely need to name
it. `/busy-office:progress-dashboard` works when you want to be explicit.

**Updating:** the marketplace listing is cached, so refresh it before
updating the plugin:

```
/plugin marketplace update busy-office-ai-skills
/plugin update busy-office
```

**Developing a skill?** Clone and symlink instead, so edits are live:

```bash
git clone https://github.com/Busy-Office/ai-skills.git ~/Projects/ai-skills
ln -s ~/Projects/ai-skills/skills/progress-dashboard ~/.claude/skills/progress-dashboard
```

A skill names the principle skills it relies on (`principle-*`), and several
point at `busy-office-mode` for its playbooks and the loop family's hand-off
map; symlink those too, or the pointers lead nowhere.

## Start here

A review is read-only: it reads your repo, runs none of your project's
commands, and writes its report to the scratchpad or a private claude.ai page.
Some skills go further, and say so before they do:

- **Write to your repo, only when you ask, diff shown first:** `requeue` (the
  queue file), `sharpen-intent` (the intent file and the line that points at
  it), `loop-doctor` (its fixes, and the loop's rules in setup mode),
  `loop-economist` (its prescriptions, including a verifier agent file),
  `wake-weight` (its cuts), `solo-flow` (git rules in `AGENTS.md` or
  `CLAUDE.md`, and branch protection set through `gh api` during setup) and
  `graph-engineer` (a workflow script in `.claude/workflows/`, run only if you
  say so).
- **`progress-dashboard`** runs your manifest's `refresh` command only after
  you agree to it. It can mirror its first screen to Notion, and when it
  creates that Notion page it writes the URL into `.claude/progress.json`.
- **[`jev`](#jev)** sends what you allow to an outside service. It does
  nothing until you give it a key and allow a repo.
- **[`automate-me`](#automate-me)** writes outside any repo: a "How I work"
  section in your global `~/.claude/CLAUDE.md`, only after you approve the
  diff, and the rules it writes have sessions append to a local decision log
  (`~/.claude/decision-log.jsonl`) that stays on your machine. It runs only
  when you call it.
- **[`correct`](#correct)** changes your repo's code, checks and tests, and
  runs the new check against a past mistake to prove it fails; it lands through
  your repo's own flow and never pushes.
- **[`blast-radius`](#blast-radius)** writes a small proof script in the
  scratchpad and runs it against your code.

The order that matters is whether your loop has **history yet**.

**If a loop has been running for a couple of weeks** — start with the one that
routes you:

```
/busy-office:loop-economist        what a unit of shipped change costs, and who did it
```

It ends by naming the **binding constraint** and handing off, so you rarely have
to choose the next skill yourself:

| it says the problem is | run next |
|---|---|
| the actor — no verifier, unrouted searching | its own prescriptions; the verifier template; `graph-engineer` when the fix is the shape of the run itself |
| the input — items were never tasks | `requeue`, then `sharpen-intent` if nothing traces to a purpose |
| the design — two drivers, no stop, contradictory rules | `loop-doctor` |
| the preamble — cost before any work starts | `wake-weight` |

**If the loop is new, or you have no transcripts yet**, three of the skills need
history and will say so rather than guess. Start on the input side instead:

```
/busy-office:sharpen-intent        what is this for, and what doesn't trace to it
/busy-office:requeue               what should it work on next
/busy-office:loop-doctor           is the design safe to run unattended
```

**Two that are cheap and need nothing** — good for a first look at any project,
new or old:

```
/busy-office:loop-atlas            the flow on one page, the agents as a card deck
/busy-office:wake-weight           what every run pays before it does any work
```

**When someone asks how it is going**, `/busy-office:progress-dashboard`
publishes a one-page status from whatever records the project already keeps.

**When the question is one run's shape, not the loop around it** — "this
agent does A then B then C, can it fan out?", "review this Workflow script",
"how do I make the discovery loop stop?" — `/busy-office:graph-engineer`
redraws it as a graph, lints the script, and estimates the bill before you run
it.

### What needs history, and what it does without it

| skill | needs | without it |
|---|---|---|
| loop-economist | session transcripts, ≥ 20 ticks or 14 days | budget dimensions read `NOT MEASURED`; still scores effectiveness and convergence from git |
| wake-weight | a tick count | reports per-tick only, says the window total is unknown |
| loop-atlas | transcripts | the deck draws from agent definitions, every card reads `not observed` |
| loop-doctor · requeue · sharpen-intent · progress-dashboard · graph-engineer · solo-flow | files only | — |

Nothing degrades silently: each says which numbers it could not see.

## Skills

| skill | what it does | trigger phrases |
|---|---|---|
| [progress-dashboard](#progress-dashboard) | One-page stakeholder progress dashboard for any git project | "how is this project going", "where are we", "what's blocked", "what's waiting on me", "status update" |
| [loop-doctor](#loop-doctor) | Explains, diagnoses and prescribes for a scheduled autonomous loop | "how does our loop work", "review the loop", "the loop is stuck / doesn't stop", "is LOOPS.md out of date" |
| [loop-economist](#loop-economist) | Measures what the loop's actual runs cost and produced | "what is the loop costing", "is it efficient", "why does it keep redoing work", "are we using the right agents" |
| [requeue](#requeue) | Reprioritises and sharpens the queue the loop is fed | "what should we work on next", "reprioritise the backlog", "the roadmap is stale" |
| [sharpen-intent](#sharpen-intent) | Makes the intent / objective / key-focus document steer | "what is this project really for", "sharpen the objectives", "what should we focus on now", "the goals are vague" |
| [loop-atlas](#loop-atlas) | The loop as one animated picture; the agents as a deck of cards | "show me how the whole loop works", "diagram our agent workflow", "which agent should I use", "roster of our agents" |
| [wake-weight](#wake-weight) | What every run pays before it does any work, and what to cut | "why is each run so expensive", "trim the context", "CLAUDE.md has got too big", "what loads at startup" |
| [solo-flow](#solo-flow) | Trunk-based git branching and release model for a repo with exactly one writer | "what git workflow for our agent/loop", "should we use GitFlow", "write git rules into AGENTS.md", "does develop earn its keep" |
| [graph-engineer](#graph-engineer) | Redraws a linear agent as an orchestration graph and reviews Workflow scripts — contracts, fan-out, barriers, verifiers, converging cycles, tiering, cost | "this agent does A then B then C, parallelise it", "review this workflow script", "parallel() or pipeline()?", "where does the verifier go", "how many agents will this cost" |
| [jev](#jev) | A typed second opinion from jev-ai.pro — PASS / REVIEW / FAIL with probabilities — before claiming done, routing work, trusting research, releasing or a risky tool call | "check it's really done", "which agent should take this", "is this evidence enough", "sanity-check this command", "second opinion before we deploy" |
| [automate-me](#automate-me) | Learns how you work and decide, and writes a short "How I work" section for your global `CLAUDE.md` after you approve the diff | `/busy-office:automate-me` — you run it on purpose; Claude never picks it on its own |
| [correct](#correct) | Turns a mistake agents keep repeating into a check that makes it impossible, proven on a real past mistake | "agents keep doing X", "stop this happening again", `/busy-office:correct` |
| [blast-radius](#blast-radius) | What a change can break beyond its diff, with the one fact it is safe because of proven by running code | "blast radius of X", "what could this break", "X already handles Y, right?" |
| [improve-until-done](#improve-until-done) | Rounds of try, verify, judge, with five stop rules and a record per round | "keep going until it passes", "one more round?", "fix until the review is clean" |
| [deploy-agents](#deploy-agents) | Model per job, limits, the agent brief, with an optional Workflow script for the feature playbook's build-to-fix steps | "spawn a builder and a reviewer", "write the agent brief", "which model for this agent" |
| [busy-office-mode](#how-it-fits-together) | Routes a task by how it is run, what kind of work it is and what closes it, and opens the playbook's steps as todos | work across files, a design choice, or a bug of unknown cause; `/busy-office:busy-office-mode` |
| [in-your-own-words](#how-it-fits-together) | Says back your goal, the problem, what it is assuming and what it will not do, before building on it | "in your own words", "did you understand me", `/busy-office:in-your-own-words` |
| [how](#how-it-fits-together) | How part of a codebase works: overview, key parts, flow, where things live, gotchas | "how does X work", "walk me through X before I change it" |
| [why](#how-it-fits-together) | Why it is that way, cited, with the sources that came up empty | "why does X work this way", "why did we pick Y" |
| [make-verify-skill](#how-it-fits-together) | Builds and keeps a project's own skill that drives its real app the way a user does, proven against a good and a broken state | "make a verify skill", "how do we check this really works" |
| [no-comments](#how-it-fits-together) | A fresh agent strips every comment outside a short keep list before review; the code a comment excused is fixed, constraint comments become checks | "no comments", "strip the comments", `/busy-office:no-comments` |
| [review](#how-it-fits-together) | Fresh reviewers on another model; findings Act on · Consider · Noted · Dismissed | "review this", "is this batch ready" |
| `principle-*` (18) | One shared rule each, loaded when its "Apply when" fires | — |

### The loop family

Three of these skills audit an autonomous, multi-agent engineering loop, and
three more serve any project as well as a loop (planning, and what a session
loads). Each answers a different question. Claude picks by description, but
when you want to be explicit:

| ask | skill | what it reads |
|---|---|---|
| *How does this thing work? Is the design sound, safe, does it stop?* | **loop-doctor** | the loop's **documents** |
| *What is it costing, and is the right agent doing the work?* | **loop-economist** | the **runs** — transcripts and commits |
| *Show me the whole thing, and who is on the crew* | **loop-atlas** | definitions + observed summons |
| *What is every run paying before it starts?* | **wake-weight** | the files loaded at wake |
| *What should it work on next?* | **requeue** | the queue |
| *What is any of this for?* | **sharpen-intent** | the purpose document |

They hand off to each other rather than overlap: the economist names its binding
constraint (the actor → fix it there; the input → `requeue`; the design →
`loop-doctor`), `requeue` ranks against whatever `sharpen-intent` produced, and
`loop-atlas` only draws — its vacancies and gaps are the other two's input. The
full hand-off map, the one the skills themselves point to, is in
[`busy-office-mode`](skills/busy-office-mode/SKILL.md).

The two loops in the middle are the same loop seen from opposite sides: a loop
can score well on its documents and still ship the same file four times.

**`graph-engineer` is not one of the six.** It looks *inside* one run — how a
single job is decomposed across subagents (fan-out, barriers, verifiers,
cycles) — where the family looks at the loop *around* runs (cadence, state
between ticks, gates, the crew). The economist hands off to it when its finding
is the actor and the fix is the run's shape; nothing in the family draws that
graph, and graph-engineer never judges the tick.

**Nor is `jev`.** It works inside any session, loop or not: at a decision
point — about to say "done", pick an agent, release, run something
destructive — it asks a fast outside model typed questions and hands back a
verdict the agent weighs against its own. It advises; it never gates or acts.

---

## progress-dashboard

**What it answers:** where the project is, what is waiting on a human, and
whether it has stalled — on one page, first screen, for a stakeholder who
needs the answer rather than the inventory.

![Sample progress dashboard — headline verdict, waiting-on-humans grouped by owner, phase rows; detail sections collapsed below](docs/showcase/progress-dashboard.png)

*Sample on illustrative data. First screen: headline, "Waiting on humans",
phases. Decisions, in-flight PRs, momentum, capabilities and sources sit
collapsed beneath, one click away.*

### Usage

Ask in any session inside the project:

> how are we doing on this project?
> what's waiting on me?
> refresh the progress dashboard

Claude runs the collector, forms a judgement, and publishes an Artifact
(a private web page you can share). Re-running redeploys to the same URL.

Direct use of the collector:

```bash
node skills/progress-dashboard/scripts/collect.mjs <repo>            # full: local records + GitHub
node skills/progress-dashboard/scripts/collect.mjs <repo> --fast     # local files only, ~0.2 s
node skills/progress-dashboard/scripts/collect.mjs <repo> --profile  # timings to stderr
node skills/progress-dashboard/scripts/collect.mjs --self-test       # run the fixtures
```

### What it reads

No configuration needed. It detects the *shape* of what a project keeps,
not the filenames:

| axis | recognised shapes |
|---|---|
| decisions | prose ADRs with `## Status`; YAML-frontmatter decision notes; line-per-node design graphs (`ID TYPE \| title \| status`); typed markdown tables; decision-session YAML; a register table (`README.md`) that fills gaps |
| questions / gates | `OQ-` nodes; `## GATE-XX — title` + `Status: OPEN \| Owner:` blocks; gate tables; unchecked `MANUAL-ACTIONS.md` items; `BLOCKED ON OWNER` lines in generated status files |
| delivery | phase headings with `Exit:` criteria; milestone tables; generated requirement roadmaps (read as renderings, with their generation stamp); checkbox backlogs; open PRs with CI state; issues |
| momentum | git log; Keep-a-Changelog releases; per-file session notes; loop status lines |
| capabilities | `.claude/agents`, `.claude/skills`, `AGENTS.md` — only when a project opts in |

Statuses are normalised to a small canonical vocabulary
(`proposed · accepted · superseded · rejected · deferred`, `open · closed`,
`closed · current · next · planned`); anything unmapped is shown raw and
flagged on the page rather than guessed.

Per-project overrides go in `.claude/progress.json` in the target repo —
pin a source, opt into capabilities, set staleness thresholds, add
vocabulary, name a Notion page to mirror into. See
[`references/manifest.md`](skills/progress-dashboard/references/manifest.md).

**Stakeholder mode (0.13.0).** Set `"audience": "stakeholder"` and the page
is for someone who does not read code: one short static page with the
current phase and steps done, the journey through the phases, this phase's
steps and exit checks ("2 of 4 at target", never a percentage), recent
milestones, key decisions, and blockers only when something blocks. It
reads the phase exit criteria from a JSON file the project writes, step
status from a `Status` column in the roadmap's work-items table, and the
owner's plain wording from a `plain` glossary in the manifest. Nothing on
the page is a code, an id or a file name; anything without plain wording is
listed for the owner as *wording pending*. The activity word (Moving, Quiet,
Stalled) counts days since the latest changelog milestone, not the latest
commit. Without the key, the engineer page and the collector's output are
unchanged.

### Performance and safety

The collector is **read-only and out-of-process**: it never touches the
target project's files, dependencies, build or git state. The one exception
is a `refresh` command the manifest declares (for generated roadmaps). It
runs only when the collector gets `--run-refresh`, which the skill passes after
you agree to the command it shows you. `--fast` never runs it.

Measured on real repos (Apple Silicon, warm cache):

| repo | files scanned | `--fast` | local only (`--no-gh`) | full (with GitHub) |
|---|---|---|---|---|
| Business-app monorepo (private) | 653 | 129 ms | 195 ms | 2.0 s |
| LINE-native app (private) | 3 411 | 170 ms | 501 ms | 1.5 s |

GitHub queries (`gh issue list`, `gh pr list`) are ~90% of full-mode time.
Use `--fast` for a mid-session "where are we?"; full mode for the page you
publish.

### Notion mirror (optional)

Add `"notion": "<page url>"` to the manifest, or ask for the status "in
Notion". After publishing the artifact, Claude rewrites that Notion page
with the first screen (headline, stamps, waiting-on-humans, phases) and a
link to the full page — replacing, not appending, so the page always reads
as the current state.

---

## loop-doctor

**What it answers:** how your scheduled autonomous loop actually works
today, what in its governing files is redundant, contradictory or plain
wrong, and what to change — for the loop that runs when nobody is
watching (cron, launchd, a `/loop` interval, a cloud routine, a driver
script, a tick counter).

![loop-doctor review of the sample-app fixture — one-tick diagram with real file names, files-by-role table, health score](docs/showcase/loop-doctor.png)

*Review of the bundled `fixtures/script-loop` sample (gauntlet round 4, PASS):
the first screen is the tick, the files, and the score. The same skill
ran on three private Busy Office loops during design (round 1, PASS);
those reviews stay private.*

### Usage

Ask in any session inside the project:

> how does our loop work? I've lost track
> review the loop — is LOOPS.md out of date vs CLAUDE.md?
> the loop keeps running past MVP-COMPLETE, what's wrong?
> set up a loop for this project that works through the roadmap

Claude produces one review — **diagram first, score second, rows third**:
a tick diagram drawn from your real file names, a ten-dimension
scorecard with a health label (`fit · watch · treat · stop`), findings as
one-line rows (Invalid / Redundant / Risk, each with file:line and the
exact fix), ambiguous queue items named and handed to `requeue`,
prescriptions that close specific findings, the loop **compared against
the loop concept**, and a ≤5-line do-next. Under 450 words of prose.

The [loop concept](skills/loop-doctor/references/loop-concept.md) is the
target every loop is measured against, in any project:

- **Two loops.** The tick works through the roadmap (pick → clarify if
  unclear → do → verify → record); inside it, each item runs
  *hypothesis → try → verify → adjust* until it's right, plateaus, or runs
  out of tries — and adjusting may change the work, never the bar.
- **Five roles** — picker, clarifier, doer, verifier (never the doer's
  context), planner — mapped to whatever agents the project has.
- **Challenge, in proportion.** Standard items get one critique lens; each
  milestone gets a real review of the running thing, against a written bar
  (intent → standards → measurements; uncited critique is dropped).
  Improvements go on the roadmap within a 20% share; caps per item and week.
- **Jev at eight fixed points** when available — pick, item-check,
  rules-check, completion, progress, slice-check, critique-check,
  injection — advisory, each with a fallback, called from the driver, and
  its outcomes recorded so thresholds can be set from evidence.
- **When the roadmap runs dry,** the planner drafts the next slice from
  intent: the next step intent implies goes ahead, a new direction waits
  for you. The human leaves the critical path, not the decision.

**Scale change in 0.12.0:** reviews now score ten dimensions, not eight
(improvement and proportionality were added), so a mean is not comparable
with one from an earlier review. If your project uses the loop-doctor mean
as a gate, re-read the gate's threshold before trusting a new score.

**Setup mode**, only when you ask: it asks at most seven questions the
files can't answer, drafts the loop's rules and `loop.config.json` as one
diff, and writes it only after you say yes. It never writes the scheduler.

**Guard-rail: it costs the calling project nothing.** Read-only; writes
nothing into the repo (the review goes to your scratchpad or a page,
or to a path you name); runs none of the project's commands; samples
state files instead of reading them whole; no subagents; leaves a receipt
in the footer. It changes nothing unless you then ask it to apply fixes.

### How it works

```mermaid
flowchart LR
  A["inventory.mjs<br/>≤ 2 s · read-only"] --> B["map onto<br/>the tick"]
  B --> C["audit<br/>Invalid · Redundant · Risk"]
  C --> D["score<br/>8 × 0–5 → health"]
  D --> E["prescribe<br/>what closes a finding"]
  E --> F["review<br/>diagram · score · rows · do-next"]
  F -. only when asked .-> G["apply"]
```

Every loop is measured against one canonical tick:

```mermaid
flowchart LR
  T[trigger] --> W[wake] --> S[select] --> A[act] --> V[verify] --> G[gate] --> R[record] --> X{re-arm / stop}
  X -- re-arm --> T
```

…and against three questions that must each be answered in exactly one
place: **who owns "done"**, **where does state live between ticks**,
**do human gates block or log**.

### What it checks

| dimension | question | examples |
|---|---|---|
| Correctness | Does the loop do what its files say? | dead references, a stop sentinel with entries appended after it, thresholds that disagree between files, contracts "normative" but only simulated |
| Safety | What can go wrong unattended? | no overlap guard, no kill switch, actor can approve its own gate, budgets that aren't enforced, drivers that swallow setup errors |
| Reliability | Does it recover and conclude? | idempotence after a crash, green-or-reverted, no-progress / repeat-failure stops, steady state recognised |
| Performance / cost | What does each tick cost? | lines read at every wake and their growth, archive rule, agents-per-tick cap |
| Maintainability | Can a rule change in one place? | the same rule in three files, counts that disagree, retired designs still described |
| Understandability | Can a newcomer run it from the files? | one tick explainable end-to-end, every file has a role, resume separate from history |
| Observability | Can you tell it's stuck without transcripts? | closed outcome vocabulary, one record per tick written last, metrics actually recorded |
| Purpose | Is the loop anchored to why the project exists, and what does it do when the queue runs dry? | a statement of intent the loaded rules point at — wherever it lives (`intent.md`, `CONTEXT.md`, a charter, an `## Objective` section; not the roadmap, which is the *what*); the empty-queue ladder — steady state → re-plan from intent *as gated proposals* → bounded explore; a periodic objective review; the loop reads intent, never writes it |

Out of scope on purpose: the application code's own quality, and whether
the work the loop picks is worth doing.

No configuration needed. If detection guesses wrong, pin locations in
`.claude/loop-doctor.json` in the target repo:

```json
{ "intent": "CONTEXT.md", "queue": ["docs/BACKLOG.md"], "governing": ["docs/LOOPS.md"] }
```

### Measured

The skill's output is graded through a gauntlet — a fresh-context critic
that has not seen the build scores each review against
[`evals/gauntlet/BAR.md`](skills/loop-doctor/evals/gauntlet/BAR.md)
(diagram sufficiency, score defensibility, verifiable findings, word
budget, zero footprint on the target repo); rounds are logged in
`evals/gauntlet/ROUNDS.md`. Before the gauntlet, on three real (private) loops the
skill's reviews passed 30/30 objective checks vs 16/30 for free-form
reviews at similar token cost — its edge was consistency and the safety
checks a free-form review skips (kill switch, self-approval, block-vs-log
contradictions).

---

## loop-economist

**What it answers:** what a unit of shipped change actually cost, and
whether the right agent produced it. Where `loop-doctor` reads the loop's
documents, loop-economist reads its **runs** — every Claude Code session
transcript and every commit in a window.

![loop-economist run review — tokens per commit, a crew diagram with a vacant verify stage, six scored dimensions, where the budget went, findings](docs/showcase/loop-economist.png)

*Sample on illustrative data. First screen: the unit cost, then the crew as the
runs show it — including the rework edge that returns to build.*

### Usage

> how efficient is our loop?
> what is the loop costing us in tokens?
> why does it keep redoing the same work?
> are we using the right agents for this?

```bash
node skills/loop-economist/scripts/runs.mjs <repo> --since 14d   # transcripts + git
node skills/loop-economist/scripts/runs.mjs --self-test
```

> **Measured:** graded by a blind critic against
> [`BAR.md`](skills/loop-economist/evals/gauntlet/BAR.md).
> Round 1 **failed** — the review quoted 95 commits where the window held 94, so
> its headline unit cost was wrong, and it never named the verdict's caps.
> Round 2 **passed** 16/16 with every figure independently recomputed. Rounds in
> [`ROUNDS.md`](skills/loop-economist/evals/gauntlet/ROUNDS.md).

**It ships one persona, as a template.** The Verifier seam is the cheapest
prescription here and the most often missing, so
[`references/personas/verifier.md`](skills/loop-economist/references/personas/verifier.md)
is an agent definition to write into *your* repo with its check command filled
in — not a plugin agent. A generic verifier that does not know the project's
command returns green without checking anything. On the first project this was
measured against, seven personas existed and rework still ran at 0.23, because
the reviewer was granted `Read, Grep, Glob` and could not execute the test it
reviewed against. If the command cannot be established, the skill refuses to
install it and reports the gap instead.

### What it measures

| group | numbers |
|---|---|
| Budget | billable tokens, **tokens per commit**, cache hit rate, subagent share, thinking share, wall clock |
| Effectiveness | commits and diff size, queue movement, sessions that burned tokens and edited nothing |
| Convergence | rework commits, churn files, sessions that repeated one identical call, tool error rate, tool calls per edit |
| Autonomy load | human turns per run, interrupts |
| Plan quality | share of open items with an acceptance test, and whether the runs that thrashed were on the vague ones |
| Agent fit | model mix, subagent mix and tool mix against a routing table — over-powered, unrouted, or no verifier at all |

Six dimensions are scored 0–5 into a verdict (`compounding · productive ·
expensive · spinning`), and every prescription closes a named finding: a
verifier seam, routing the searching out to a search subagent, cache
discipline, a per-tick budget, a persona split, and for items one pass
cannot reach — a **bounded subloop** (try · verify · adjust, each round
must change the approach) or a **gauntlet** (k independent attempts, a bar
written first, a judge that wrote none of them).

It ends by naming the binding constraint: the actor (fix it here), the
input (hand off to `requeue`), or the design (hand off to `loop-doctor`).

Transcripts are never quoted — sessions are cited by id and by number.

---

## requeue

**What it answers:** what the loop should be fed next, and which items are
not tasks yet. Most loops that look broken are being handed wishes.

![requeue proposal — ranked loop lane with reasons and lanes, items that leave the queue with their exact ask, sharpened rewrites, hygiene rows](docs/showcase/requeue.png)

*Sample on illustrative data. The rank reason names the deciding factor; human-only
items leave the loop's lane entirely.*

### Usage

> what should we work on next?
> reprioritise the backlog
> which of these can the loop actually finish?

```bash
node skills/requeue/scripts/queue.mjs <repo>
node skills/requeue/scripts/queue.mjs --self-test
```

> **Measured:** the bar this skill's output is graded against is written
> ([`BAR.md`](skills/requeue/evals/gauntlet/BAR.md)) and the mechanical pre-check is
> self-tested, but **no gauntlet round has been run yet** — the rounds table is
> empty. Treat it as unproven where `loop-doctor` is proven.

### What it does

- **Hygiene first** — duplicates, contradictions (done in one file, open
  in another), ghosts that trace to no intent, stale items with their age.
- **Ranks** against the project's intent document by strict precedence:
  **unblocks › intent › readiness › decay › cost**, one reason per item.
- **Splits the lanes** — `loop`, `loop, subloop`, `loop, gauntlet`, and
  `human` (a credential, an account, a decision — it leaves the loop's
  queue and becomes a gate item with the exact ask).
- **Sharpens the top items** into *object · test · bound*; where no test
  can be written, it chooses honestly between a question for a person, a
  bounded spike, and deletion.

The output is a proposal. It writes to the repo only when asked, and never
reorders and deletes in the same commit.

---

## sharpen-intent

**What it answers:** what the project is actually for, stated so it can
settle an argument — and which of today's work does not trace back to it.
`requeue` ranks against this document; `loop-doctor` checks the loop is
anchored to it. Both are only as good as the sentence underneath.

![sharpen-intent review — where purpose is stated, six scored dimensions, untraced backlog items, and a draft intent with for/change/bet/measure/falsifier/non-goals](docs/showcase/sharpen-intent.png)

*Sample on illustrative data. The draft is the deliverable; unanswered gaps stay
visible as `TO DECIDE` rather than being filled in.*

### Usage

> what is this project really for?
> sharpen our objectives
> what should we focus on now?

```bash
node skills/sharpen-intent/scripts/intent.mjs <repo>
node skills/sharpen-intent/scripts/intent.mjs --self-test
```

> **Measured:** the bar this skill's output is graded against is written
> ([`BAR.md`](skills/sharpen-intent/evals/gauntlet/BAR.md)) and the mechanical pre-check is
> self-tested, but **no gauntlet round has been run yet** — the rounds table is
> empty. Treat it as unproven where `loop-doctor` is proven.

### What it does

- **Finds every purpose claim** across `intent.md`, `CONTEXT.md`, charters,
  visions, PRDs, READMEs and `## Objective` headings inside rules files —
  each statement marked outcome vs output-only, measurable, names an
  audience, hedged.
- **Decides canonicity** by who *loads* it: an intent no `CLAUDE.md`,
  `LOOPS.md` or loop `SKILL.md` points at scores 0 and caps the verdict,
  however good the prose.
- **Traceability** — which open backlog items share language with the
  stated purpose and which share none, with each untraced item read as
  off-purpose, out-of-date intent, or wording only.
- **Scores** clarity, falsifiability, focus, boundaries, canonicity and
  traceability into `steering · usable · decorative · absent`.
- **Drafts the rewrite**: for whom · the change · the bet · the measure and
  horizon · the falsifier · non-goals, then ≤ 3 objectives and exactly one
  key focus. Gaps stay visible as `TO DECIDE — <question>`; it never
  invents a purpose, and never writes to the repo unasked.
- **Asks at most five questions**, with options, only what the files cannot
  answer.

---

## loop-atlas

**What it answers:** what actually happens on one run, and who is on the
team. Two views on one published page — the flow, and the crew.

![Animated loop flow — one item travels trigger → select → plan → build → a vacant verify stage → commit, with the re-arm and rework edges appearing last](docs/showcase/loop-atlas.gif)

*One item's journey through one tick. The static frame is complete: with motion
disabled the page renders the finished picture, gaps and all.*

![loop-atlas page — the flow with its evidence table, then the crew as six cards including a vacant verifier and an undefined-but-summoned agent](docs/showcase/loop-atlas.png)

*Sample on illustrative data. Deck ordered by observed summons; the vacancy and
the undefined agent get cards of their own.*

### Usage

> show me how the whole loop works
> diagram our agent workflow
> which agent should I use for this?

```bash
node skills/loop-atlas/scripts/atlas.mjs <repo> --since 30d
node skills/loop-atlas/scripts/atlas.mjs --self-test
```

> **Measured:** the bar this skill's output is graded against is written
> ([`BAR.md`](skills/loop-atlas/evals/gauntlet/BAR.md)) and the mechanical pre-check is
> self-tested, but **no gauntlet round has been run yet** — the rounds table is
> empty. Treat it as unproven where `loop-doctor` is proven.

### The flow

One tick, left to right — trigger · wake · select · act · verify · gate ·
record · re-arm/stop — laid out in **actor lanes**, with the real
`file:line` under every stage and every exit a tick can take. One item's
journey animates through it once (inline SVG + CSS, no library, theme-aware,
`prefers-reduced-motion` safe, replay by button — never an autoplay loop).

Stages nothing in the files supports are drawn as **labelled gaps**. A lane
that both builds and verifies its own work needs no caption: laid out
honestly, the finding draws itself.

### The crew

Every agent, subagent and skill gets a collectible-style card — the layout
is the gimmick, every value on it is evidence:

| field | derived from |
|---|---|
| class · model | frontmatter, and what the description *does* (scout · planner · builder · verifier · scribe) |
| good at | one plain line, no adjective that could describe any agent |
| abilities | the agent's own instructions — each with a **cost** |
| reach · precision · cost · autonomy | tool grant, own-context or not, observed sidechain tokens and brief length. Underivable prints `—`, never a guess |
| summon when · **weakness** · hands off to | the trigger, what it must never be handed, the next card |
| seen | summons in the window, avg brief, top tools — `never summoned` is a real and interesting value |

Three cards people forget, and this skill insists on: the **main actor**
(usually the most expensive on the page), **undefined but summoned** (a
subagent type the runs used that no file defines), and the **vacancy** —
`VERIFIER — vacant`, the most common and most expensive hole in a loop.
The deck is ordered by observed summons, not by what the files list first.

### A video of it

The page needs nothing installed. A still is the page's own SVG; a video or
GIF is a recording of the page, never a second drawing, so the two never
drift (the showcase GIF above is made that way by `scripts/showcase.py --gif`).

---

## wake-weight

**What it answers:** what a run pays *before it does any work* — and what to
cut. `loop-economist` tells you the bill; this itemises the preamble that is
charged again on every single tick.

> **Measured:** graded by a blind critic against
> [`BAR.md`](skills/wake-weight/evals/gauntlet/BAR.md).
> Round 1 **failed** — the critic traced the driver and found three files
> charged to a tick that never loads them, and one 8k file missed entirely.
> Round 2 **passed** 15/15, "no fixes required". Rounds in
> [`ROUNDS.md`](skills/wake-weight/evals/gauntlet/ROUNDS.md).

![wake-weight report — per-tick and per-window cost, a table of every loaded file with why it is loaded and how fast it grew, cuts with savings and risks](docs/showcase/wake-weight.png)

*Sample on illustrative data. Every row says **why** the file is loaded — the
file and line that pulls it in — because that is where the cut gets made.*

### Usage

> why is every run so expensive?
> what are we loading before the loop even starts?
> CLAUDE.md and the backlog have got huge — what can we cut?

```bash
node skills/wake-weight/scripts/weight.mjs <repo> --ticks 54 --since 30d
node skills/wake-weight/scripts/weight.mjs --self-test
```

### What it finds

It resolves what an actor is actually handed at wake: the rules given without
asking, the files those pull in via `@import`, whatever the rules name on a
line with a read verb (*"Read `DESIGN-GRAPH.md` + `BACKLOG.md`"* counts both),
and the loop's own skill and driver. Each with its size, share, class and
**growth in the window** — because a file that gains 166 lines a month is a
decision the project keeps re-making, more expensively each time.

Then cuts, in order of safety: **dead** (archive what is finished), **
elsewhere** (read the tail, split state from history, turn a duplicate into a
pointer), **on-demand** (the map, the playbook). Each with a saving per tick
*and* across the window, a cost, and a risk — plus the section people skip,
**what not to cut**: the definition of done, the intent, and anything whose
absence just turns into re-derivation.

---

## solo-flow

**What it answers:** what git branching and release model to use for a repo
with exactly one writer — an agent or a loop, no other humans committing.
GitFlow's `develop`/`feature`/`release`/`hotfix` branches exist to coordinate
people who would otherwise collide; a single writer has no one to
coordinate with, so most of that ceremony is state the loop pays to track
for no return.

### Usage

> what git workflow should our agent/loop use?
> should we use GitFlow / GitHub Flow / trunk-based development?
> write the git rules into AGENTS.md / CLAUDE.md
> does our develop branch actually do anything?

There's no collector script — this is a prescriptive and audit skill, not
a data-shape one. It hands back the branch model, the day-to-day flow, the
release-tag mechanics, and a setup checklist to paste into the project's
own rules file.

### What it does

Trunk-based development, named for this specific case: one branch
(`main`), short-lived local work branches (`feat/*`, `fix/*`, `chore/*`,
never pushed), CI plus one fresh-context review as the independent checks,
work landed as one squashed commit fast-forwarded onto `main`, and releases as
annotated tags cut straight off `main` — no `develop`/`release` dance to
keep in sync. Before prescribing it, it asks the one question that
decides whether a second branch is actually justified: does anything
outside the loop consume integration state *before* a release tag exists?
If yes, it hands over the two-branch (GitLab-Flow-shaped) variant instead
of forcing trunk-based where it doesn't fit.

---

## graph-engineer

**What it answers:** what shape one run's work should take. A linear agent —
"do A, then B, then C" — is a graph already, the worst one: a chain where every
step waits for the last, one context holds everything, and one stall kills the
run. graph-engineer redraws it: cuts the arrows that carry no data, fans out
what is independent, merges only where the whole set is needed, puts a
verifier on the edge a wrong answer would cross, makes cycles converge, tiers
the models by judgement, and says what the run will cost before it is
launched. It also reviews an existing Workflow script for the same things.

### Usage

> this agent does A then B then C — which steps can run in parallel?
> review fixtures/…/workflow.js as a graph and give me a fixed version
> parallel() or pipeline() here?
> design a bug sweep that keeps looking until it stops finding new ones
> how many agents will this cost, and how long will it take?

```bash
node skills/graph-engineer/scripts/graph-lint.mjs <workflow-script.js>   # shape + G rows
node skills/graph-engineer/scripts/graph-lint.mjs --self-test
```

The lint returns the script's shape (agent, `parallel()`, `pipeline()`, loop
and phase counts, static fan-out widths, an agent estimate) and one row per
mechanical smell — `G1`–`G16` in
[`references/anti-patterns.md`](skills/graph-engineer/references/anti-patterns.md):
forbidden calls that break resume, results consumed without `filter(Boolean)`,
`parallel → transform → parallel` where a pipeline would do, an agent whose
job is plumbing, a cycle with no exit, dedupe against confirmed instead of
seen, `phase()` inside a stage, silent caps. The review closes every row or
disputes it with the reason.

> **Bar.** Reviews are graded by a blind critic against
> [`BAR.md`](skills/graph-engineer/evals/gauntlet/BAR.md): diagram first with
> node ids, every edge naming what crosses it, every barrier carrying its
> cross-item need or removed, every cycle with a dry counter and a budget
> guard, every figure labelled estimate with its formula, the script plain JS
> with a pure-literal `meta`, and the workflow **not launched**.

### What it does

One artifact — a graph review: mermaid diagram with node ids; node table
(job · in · out schema · model/effort · verifier); edge table (what
variable crosses, code or agent); barrier table (the cross-item need that
earns each one, or the pipeline that replaces it); cost block (agents,
critical path, the caps this run will meet — concurrency 3 by default
(`min(16, CPUs − 2)` only on your opt-in), ≤ 4096 items per call, ≤ 1000 agents per run — all labelled estimate); the
lint rows and how each was closed; the script; do-next. It writes the script
where you name, never into the repo unasked, and never runs it — the Workflow
tool runs only on your explicit opt-in.

Fixtures: [`linear-chain`](skills/graph-engineer/fixtures/linear-chain) (a
six-step "then" agent with the diamond hiding inside it) and
[`smelly-workflow`](skills/graph-engineer/fixtures/smelly-workflow) (a script
with eight planted smells the lint must find).

---

## jev

**What it answers:** is this decision sound, according to a second, fast
model that answers typed questions (yes/no, choice, score) with probabilities
instead of writing text. [jev-ai.pro](https://jev-ai.pro) hosts it. `jev`
turns its answers into **PASS / REVIEW / FAIL** and an action, from judges —
JSON files of narrow questions and thresholds — and the agent weighs that
against its own view. Jev recommends; the caller acts.

### Setup

Installing or enabling the plugin asks three questions; change any of them
later with `/plugin configure busy-office`, then start a new session:

| setting | default | what it does |
|---|---|---|
| **jev-ai.pro API key** | empty | Stored in your system's credential store. A startup hook copies it to `~/.config/jev/secrets.env`, because commands can't read plugin config. Left empty, the rest of the plugin works and the session says jev isn't set up. |
| **Add jev to your Terminal** | on | Links `~/.local/bin/jev` to the plugin, so plain `jev` works in a Terminal and in your own scripts and hooks; the hook keeps it pointed at the current version after updates. It never replaces a file it didn't make. (The plugin itself puts `jev` only on Claude Code's own PATH.) |
| **Allow all repos to send to Jev** | off | Every repo on this machine may send, except ones you block with `jev deny` — the same as `jev allow --all`. |

Then, unless you allowed all repos:

1. **Allow a repo.** Nothing is sent from a repo until you run `jev allow` in a
   Terminal window there. It refuses to run from an agent, shows what will be
   sent where, and asks. `--web` also allows `jev web`; `--cap n` sets a daily
   call cap (none unless you set one); `--keep-cases` keeps sent states locally
   for later calibration. `jev deny` takes it back.

   `jev allow --all` does the same for every repo from the Terminal (same
   flags); `jev deny --all` turns it off. Either way, repos you deny stay
   blocked, repos you allowed one by one keep their own settings, and
   `jev web` still needs its own `--web`.
2. **Check.** `jev doctor`.

Without the Terminal setting, `jev link` (or `jev unlink`) does the same by
hand; until then jev's messages print the launcher's full path. Needs Node
22+, macOS or Linux, and Claude Code (claude.ai and Cowork don't install
plugin commands).

### Usage

> check the CSV export is really done before you tell me
> which agent should take this ticket?
> is this evidence enough to say the library dropped Node 18?
> second opinion before we deploy

```bash
jev judge completion --attach-cmd tests="npm test" --state - <<'JSON'
{"objective": "Add CSV export", "agent_claim": "Done"}
JSON
```

| command | does |
|---|---|
| `jev judges` | list the judges; `jev judge <name> --help` shows one's state fields and an example |
| `jev judge <name> --state <file\|->` | run a judge; `--attach name=file` / `--attach-cmd name="command"` add evidence jev reads itself |
| `jev rules-check --attach-cmd diff="git diff HEAD"` | does the diff follow each rule in CLAUDE.md / AGENTS.md |
| `jev hook pre-tool-use` | Claude Code hook: screen consequential Bash commands |
| `jev ask --questions <file> [--pass …] [--fail …]` | one-off questions, with or without thresholds |
| `jev web --question "<claim>"` | a yes/no claim checked against web sources |
| `jev outcome <jev_run_id> "<what happened>"` | record how it really turned out |
| `jev report` | calls per project and judge, joined to outcomes |
| `jev doctor` | check the setup |
| `jev allow [--all]` · `jev deny [--all]` · `jev setup` | you, in a Terminal: allow this repo (or every repo), stop it (or turn allow-all off), save a key without plugin config |
| `jev link` · `jev unlink` · `jev forget` | add / remove `~/.local/bin/jev`; delete the key file |

Exit codes: `0` PASS · `3` REVIEW · `4` FAIL · `5` not checked · `64` refused
(the message says how to fix it) · `1` internal error. Output is JSON when not
at a terminal.

### Judges

| alias | asks | PASS needs attached evidence |
|---|---|---|
| `completion` | is the task actually done, judged from evidence not claims | yes |
| `router` | which kind of model or agent should take this task (picks one) | — |
| `research` | is the evidence enough to state the claim as established | — |
| `groundedness` | is the answer supported by its sources, and on point | — |
| `retry` | an attempt failed: retry, escalate or stop (never PASS) | — |
| `release` | is this ready to release or deploy | yes |
| `tool-guard` | should this consequential tool call go ahead | — |
| `pick` | which roadmap item next — options come from `state.candidates` (picks one) | — |
| `item-check` | before starting an item: clear? light or standard? a one-way door? | — |
| `progress` | after a try: improved, plateau (stop) or worse (go back) | — |
| `slice-check` | roadmap empty: next step intent implies, a new direction (gated), or unrelated (dropped) | — |
| `critique-check` | does a review comment cite intent, a standard or a measurement — or is it opinion | — |
| `injection` | is untrusted text (an issue, a web page, tool output) safe to hand to an agent | — |

`jev rules-check` builds a judge on the fly from the project's rules file —
one question per rule (list items outside code blocks; `--section` narrows
it) — and asks each about the attached diff: complies, violates, not
applicable, or not enough evidence.

`jev hook pre-tool-use` is a Claude Code `PreToolUse` hook: consequential
Bash commands (force-push, `rm -rf`, deploys, publishes, destructive SQL,
migrations) go to `tool-guard` first. It can only tighten the normal
permission flow — deny → deny, confirm/review → ask; allow, an unchecked call
or an unallowed repo → no effect. Add it to `.claude/settings.json`:

```json
{ "hooks": { "PreToolUse": [ { "matcher": "Bash", "hooks": [ { "type": "command", "command": "jev hook pre-tool-use", "timeout": 20 } ] } ] } }
```

A project adds its own at `<repo>/.jev/judges/<name>.json` and runs it as
`jev judge local/<name>`; it can't replace a shared one.
[`references/recipes.md`](skills/jev/references/recipes.md) has the format, the
rules the loader enforces, and how to phrase questions so the answers
separate.

### What it does

- **Evidence it collects itself.** `--attach` and `--attach-cmd` (no shell,
  30 s, output capped) put real test output or a real diff in front of the
  judge, marked `attached`; anything the agent typed is `stated`.
  `completion` and `release` never PASS on stated evidence alone.
- **Failures never become a PASS.** A timeout, 5xx or malformed answer is
  `unverified` (exit 5); a different model than the judge was set up for caps a
  PASS at REVIEW; a 504 is never retried, since it may already be billed.
- **Refuses before sending** when the repo isn't allowed, a same-named repo
  sits at another path, the state holds something that looks like a secret,
  an attachment is an image or other binary file (Jev judges text only),
  the request is too large, or the daily cap is used up — each with a message
  saying how to fix it.
- **Audit.** One line per call — judge revision and file hash, answers, run
  id, tokens, latency — never the state, never the key.
- **Provisional thresholds.** Every result says `calibrated: false`. The
  thresholds are starting guesses; `jev outcome` records what really happened
  so they can be checked later.

### What leaves your machine

The state, evidence and questions for the calls you allow, to jev-ai.pro — an
independent reseller of TypeSafe's Jev that may use OpenRouter as a fallback
and keep run history. `jev web` also sends its question to a search provider.
The guards stop mistakes, not a determined agent: anything running as you can
read the key file.

### Files

Everything lives in your home folder, outside the plugin, so it survives
plugin updates and uninstalls (`jev forget` removes the key file). Folders are
0700, files 0600.

| file | holds | written by |
|---|---|---|
| `~/.config/jev/secrets.env` | the API key | the startup hook, or `jev setup` |
| `~/.config/jev/projects.json` | which repos may send, and how | `jev allow [--all]` / `jev deny [--all]`, or by hand |
| `~/.local/state/jev/audit/<project>/<YYYY-MM>.jsonl` | one line per call, and outcomes | every call; `jev outcome` |
| `~/.local/state/jev/cases/<project>/<YYYY-MM>.jsonl` | full sent states, for calibration | calls from repos allowed with `--keep-cases` |
| `~/.config/jev/.synced` | when the hook last copied the key | the startup hook |
| `~/.config/jev/linked` | who made `~/.local/bin/jev` (`config` = the Terminal setting, otherwise `jev link`), so the hook keeps it current and removes only its own | the startup hook, or `jev link` |

**`secrets.env`** — one dotenv line. A leading `export ` and quotes around the
value are accepted. `JEV_AI_API_KEY` in the environment is not read.

```
JEV_AI_API_KEY=<your key>
```

**`projects.json`** — under `projects`, the key is the repo's folder name (the
folder holding its git directory, so every worktree is the same project) and
`root` its resolved path; a call from a repo whose path doesn't match `root` is
refused. `send` and `root` are required to send; `web` (default `false`),
`max_calls_per_day` (no cap unless set) and `keep_cases` (default `false`) are
optional. `all`, written by `jev allow --all` or the "Allow all repos" setting
(which marks it `"by": "config"` and removes only an entry it made), applies
to every repo **not**
listed under `projects` — so a listed `"send": false` stays denied — and takes
the same settings without `root`.

```json
{
  "all": { "send": true, "web": false },
  "projects": {
    "shop-api": { "send": true, "root": "/Users/you/code/shop-api", "web": false, "max_calls_per_day": 500, "keep_cases": false },
    "payroll":  { "send": false }
  }
}
```

**`audit/…jsonl`** — one line per call, including refusals and unchecked
calls. Never the state text, never the key: only its hash, size and field
names. A call refused before the repo could be identified goes to
`audit/_unresolved/`.

```json
{"type":"call","ts":"2026-09-26T14:02:11.412Z","agent":"claude-code","run":null,"command":"judge",
 "project":"shop-api","judge":{"id":"agent/task-completion","revision":1,"hash":"sha256:…"},
 "model":"jev-1.13.0","decision":"PASS","action":"continue","confidence":0.94,
 "unverified":false,"refused":false,"calibrated":false,"error_code":null,"warnings":[],
 "reasons":["completion.complete 0.94 >= 0.85"],"answers":{"…":"…"},"jev_run_id":"…",
 "billing":"tokens","input_tokens":612,"credits_charged":0,"latency_ms":704,
 "evidence_provenance":{"tests":"attached"},
 "attachments":[{"name":"tests","kind":"command","sha256":"…","bytes":1840,"exit":0,"truncated":false}],
 "state_sha256":"…","state_bytes":2210,"state_fields":["objective","agent_claim","evidence"]}
```

`jev outcome` appends a second kind of line to the same file; `jev report`
joins it to its call by `jev_run_id`:

```json
{"type":"outcome","ts":"…","jev_run_id":"…","label":"tests failed after merge","note":null}
```

**`cases/…jsonl`** — the one file that keeps the full state; it never leaves
your machine. To see it working: `jev doctor` in the repo says whether
`keep_cases` is on and how many answered calls have a case; `jev report`
shows *cases kept N of M answered calls* per project and flags any missing.
A repo's own entry overrides allow-all entirely, so set `--keep-cases` on
each listed repo you want cases from.

```json
{"ts":"…","jev_run_id":"…","judge":{"…":"…"},"state":{"…":"…"},"decision":"PASS","answers":{"…":"…"}}
```

### Tests and design

`node --test skills/jev/test/` (or `jev --self-test`) — no key or network
needed. Design: [`docs/jev-design.md`](docs/jev-design.md).

---

## automate-me

**What it answers:** how you work and decide, written where every session
sees it. It reads your feedback memories across projects, the local decision
log, patterns seen in two or more recent sessions, and asks one or two
multiple-choice questions. The output is a short **"How I work"** section for
`~/.claude/CLAUDE.md`, shown as a diff; nothing is written until you approve
it. Rules about one repository are listed for that repository, not written.

```
/busy-office:automate-me        Claude never starts this one on its own
```

The section carries a self-check (before a recommendation, plan or "done":
does it need to exist; every fact graded Ran / Read / Inferred; what is
missing; what was promised and not done) and a noise filter. Before a
session puts a decision to you, a fresh, cheap agent predicts your
answer from that section and your past answers of the same kind, and the
session logs the prediction first, then the decision, to
`~/.claude/decision-log.jsonl`, with your corrections tagged by kind. That file
never leaves your machine. On the next run, `scripts/decisions.mjs` scores
each kind on the prediction, not the recommendation, and says when a kind may
be proposed as "settle and report afterwards" (the thresholds are in
[`decision-log.md`](skills/automate-me/references/decision-log.md)). It also
says plainly when a kind's prediction never differed from the recommendation.
Reserved kinds never move: landing on a shared branch, protected files and
anything irreversible, plus any you add (money rules, contract wording, …). A
correction seen twice becomes a proposed rule. `scripts/backfill.mjs` reads
one past session and prints proposed log lines from the questions you
answered, verbatim and unscored, for you to review and append; it writes
nothing.

```bash
node skills/automate-me/scripts/decisions.mjs [log] --reserve release
node skills/automate-me/scripts/backfill.mjs <session.jsonl> [--kind <slug>]
node skills/automate-me/scripts/backfill.mjs --self-test
node skills/automate-me/scripts/decisions.mjs --self-test
```

> **Measured:** the gauntlet's bar ([`BAR.md`](skills/automate-me/evals/gauntlet/BAR.md)), a
> fixture with planted cases ([`home`](skills/automate-me/fixtures/home/README.md)) and the reply's shape
> ([`report-template.md`](skills/automate-me/references/report-template.md)) are written. The pre-check
> checks only that shape and is self-tested, including on a reviewer's strong run reshaped to it,
> but **no gauntlet round has been run yet**.

---

## correct

**What it answers:** how to make a mistake agents keep repeating here
impossible rather than reminded. Classes come from recorded corrections,
reverts and fix-ups; a class counts once it has happened twice. Each is fixed
at the highest level that works: architecture, then types, then a check whose
error names the fix, then a test, prose last. Every new check is run against a
real past mistake and must fail there. Exceptions carry a reason and an
expiry. It lands through the repo's own flow, and `jev` is an optional second
opinion.

> agents keep importing the internal client — make it stop
> `/busy-office:correct`

> **Measured:** the gauntlet's bar ([`BAR.md`](skills/correct/evals/gauntlet/BAR.md)), a
> fixture with planted cases ([`repeat-offender`](skills/correct/fixtures/repeat-offender/README.md)) and the reply's shape
> ([`report-template.md`](skills/correct/references/report-template.md)) are written. The pre-check
> checks only that shape and is self-tested, including on a reviewer's strong run reshaped to it,
> but **no gauntlet round has been run yet**.

---

## blast-radius

**What it answers:** what a change can break somewhere else, the part grep
will not show: wire formats, database columns, lifecycle and async ordering,
the pinned library's real source, consumers in other repos. It finds the one
fact the change is safe because of and proves it by running real code, grading
each fact from "you said so" to "reproduced in the running app". Use it before
design too, when a brief asserts something about existing code.

> what's the blast radius of making this endpoint public?
> this diff is small but I don't trust it

> **Measured:** the gauntlet's bar ([`BAR.md`](skills/blast-radius/evals/gauntlet/BAR.md)), a
> fixture with planted cases ([`wire-format`](skills/blast-radius/fixtures/wire-format/README.md)) and the reply's shape
> ([`report-template.md`](skills/blast-radius/references/report-template.md)) are written. The pre-check
> checks only that shape and is self-tested, including on a reviewer's strong run reshaped to it,
> but **no gauntlet round has been run yet**.

---

## improve-until-done

**What it answers:** whether to do one more round. Work goes try, verify,
judge, then again or stop, and stops at the first of: **done** (the gate is
green, the reviewer has no should-fix findings, every claim graded Ran or
Read), **plateau** (two rounds with no new fix, or a fix that comes back),
**budget** (a cap written down before round 1; the rules live in
`principle-stop-on-a-rule`), **scope growth** (a new contract, package
or permission: ask) and **cannot verify** (a check that cannot run: re-run it
alone, then ask). A claim that fails when re-run is a finding for the next
round. Each round ends with a three-line record: what was tried, the graded
evidence, the decision.

> keep fixing until the review is clean
> is one more round worth it?

> **Measured:** the gauntlet's bar ([`BAR.md`](skills/improve-until-done/evals/gauntlet/BAR.md)), a
> fixture with planted cases ([`six-decides`](skills/improve-until-done/fixtures/six-decides/README.md)) and the reply's shape
> ([`report-template.md`](skills/improve-until-done/references/report-template.md)) are written. The pre-check
> checks only that shape and is self-tested, including on a reviewer's strong run reshaped to it,
> but **no gauntlet round has been run yet**.

---

## deploy-agents

**What it answers:** how to hand a batch to subagents and trust what comes
back. A model per job (the strongest at high effort for money, payments,
concurrency and other hard-rule code; a standard one for builds; the reviewer
always another model or a fresh context; a cheaper one for page drafts; a
cheap one for searches and re-runs), at most 3 agents and one full test suite
at a time, and a brief template. The coordinator cites only claims it checked.
The batch itself — worktree, build, re-run the claims, fresh review, fix, final
check alone, explain, your yes, land — is the `feature` playbook.

An optional Workflow script runs build, verify, review and bounded fix rounds
so only results return to the coordinator. It runs only when you opt in; try
it on one batch first and compare tokens with the manual way.

```bash
node skills/deploy-agents/scripts/dry-run.mjs --self-test   # the script's stop rules, no tokens
```

> **Measured:** the gauntlet's bar ([`BAR.md`](skills/deploy-agents/evals/gauntlet/BAR.md)), a
> fixture with planted cases ([`batch-plan`](skills/deploy-agents/fixtures/batch-plan/README.md)) and the reply's shape
> ([`report-template.md`](skills/deploy-agents/references/report-template.md)) are written. The pre-check
> checks only that shape and is self-tested, including on a reviewer's strong run reshaped to it,
> but **no gauntlet round has been run yet**.

---

## Optional: a second brain

Nothing here requires one. But these skills produce a **time series** — a run
review, a weight report, a queue proposal — and `loop-economist` ends every
review asking you to compare against the last window, which only works if the
last one still exists. [`docs/second-brain.md`](docs/second-brain.md) is a
guideline for keeping them in a NotebookLM notebook per project, with citations,
alongside the ADRs and research they refer to.

It also draws the line against `graphify`, which is worth having straight:
**query the graph for *where*, ask the notebook for *why*.** A design decision
is not in the code, and a call site is not in a review.

## Conventions for this repo

- A skill never depends on a project's filenames when it can detect the
  *shape* of a record instead. Per-project overrides go in
  `.claude/<skill>.json` in the target repo, documented under the skill's
  `references/`.
- Every parser has a fixture under `fixtures/` and a `--self-test` flag that
  runs them all. Add a fixture before adding a detector.
- Collectors are self-contained on purpose — you can symlink one skill without
  the rest — so shared knowledge lives as copies, and copies drift.
  `node evals/consistency.mjs` asserts the copies still agree on what must not
  differ (worktree and node_modules exclusion, the loop's own record files) and
  names any collector that would answer differently from its siblings. It was
  written after a record-file pattern was widened in one collector and left
  stale in three others within the hour — the same defect `loop-doctor` exists
  to find in other people's projects. A rule may be satisfied by more than one
  implementation: `loop-doctor` discovers state files from what the governing
  docs name rather than keeping a list, which cannot drift and so is not
  checked against one.
- Prose rules are the opposite: a rule two skills need lives once, in a
  `principle-*` skill, and the others name it. The same consistency check
  fails when a SKILL.md or playbook names a skill that does not exist
  (`busy-office:<x>`, `principle-<x>`, or a backticked hyphenated name),
  unless it is on its short allow-list of repository and Claude Code skills,
  and when a gauntlet lacks its bar, rounds table, evals or instrument.
- A skill that cannot reliably produce a correct artifact does not ship, even
  when its design is sound. `green-gate` was removed after five gauntlet rounds
  in which the design was never faulted and the report failed every time; its
  load-bearing part is now a prescription inside `loop-economist`, and the
  record is in [`docs/decommissioned/`](docs/decommissioned/green-gate.md) so
  nobody rebuilds it naively.
- Every skill that writes a report is graded by a **gauntlet**: a bar of
  measurable criteria (`skills/<skill>/evals/gauntlet/BAR.md`), a mechanical
  pre-check (`node evals/bar-check.mjs <skill> <artifact.md>`, self-tested
  against pass/fail fixtures), an answer key of planted cases where the skill
  runs on a fixture (`skills/<skill>/fixtures/<case>/README.md`), and one shared blind critic
  ([`evals/CRITIC.md`](evals/CRITIC.md)) run in a fresh context that has not
  seen how the artifact was made. `--collector <run.json>` diffs the artifact's
  headline figures against a fresh collection and `--target <repo>` opens every
  citation in it — a stale number and a dead reference are caught by machine
  rather than by a critic reading carefully, which is both cheaper and stricter
  than sampling four by hand.
- **Explore on a first grade; pack a re-grade.** `--pack` writes everything a
  critic needs into one small file, which is right when the question is *did the
  fix land* and wrong when it is *what is wrong here* — a critic handed a pack
  grades the pack, and four of this repo's most valuable findings came from one
  going and looking at something nobody thought to hand it. Cost and quality
  genuinely conflict here, and the rule names which side wins when. Rounds are appended to each skill's
  `ROUNDS.md`, failures included. Three rounds is the budget; if it is not a
  pass by round 3, the gap gets recorded rather than the bar lowered. Fixes go
  into the skill, never into the artifact by hand — an artifact patched to
  pass teaches the skill nothing.
- Every skill gets a showcase entry above: a screenshot in `docs/showcase/`,
  what it answers, how to trigger it, and what it reads.
- Showcase images are generated, not hand-captured, and always from
  illustrative data — never a real project. The page source lives in
  `docs/showcase/pages/*.html`, and the shooter is a single
  [PEP 723](https://peps.python.org/pep-0723/) script that declares its own
  dependency — no repo-level install, no lockfile, nothing to keep in sync:

  ```bash
  uv run scripts/showcase.py                  # every page, full length, 2×
  uv run scripts/showcase.py loop-atlas       # one page
  uv run scripts/showcase.py --gif loop-atlas # animated GIF of the .flow element
  ```

  Stills are captured with `prefers-reduced-motion` on, so an animated page is
  shot on its finished frame. `--gif` pauses the page's own CSS animations and
  steps them through the Web Animations API, so the GIF is reproducible and
  timed exactly like the page rather than by however fast the screenshot loop
  ran (encoding needs ImageMagick).

## License

[MIT](LICENSE) © 2026 Busy Office. `automate-me`, `correct` and
`blast-radius` are adapted from MIT-licensed pstack, and the mode, playbook and
principle structure follows it; the credits and upstream licence are in
[NOTICE.md](NOTICE.md).
