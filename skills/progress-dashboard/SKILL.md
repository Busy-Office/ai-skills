---
name: progress-dashboard
description: "Use for \"how is it going\", \"where are we\", \"what's blocked\", \"what's waiting on me\", \"what's left\", a status update or progress report, or to refresh a dashboard. Publishes a one-page progress dashboard for any git project from the records it keeps: where it stands, what waits on people, whether it has stalled."
---

# Progress dashboard

**Use it** when someone asks how a project is going, wants a status update or progress report, asks
"where are we", "what's blocked", "what's waiting on me" or "what's left", or wants an existing
dashboard refreshed.

A project's status is scattered: decisions in one place, phases in another, sign-offs in a third,
pull requests on GitHub. This skill puts it on one page for someone who needs the answer, not the
inventory. The first screen answers three things: where the project is, what is waiting on a person,
and whether it has stalled.

## Rules for every page

- **Numbers need a sentence.** "14 accepted, 3 proposed: two of them blocked on one question" is the
  page; "14 / 3" is not. Where the data supports a conclusion, state it.
- **Never invent a percentage.** Show criteria counts where they exist, status otherwise.
- **Thin data, short page.** Leave out a section with nothing in it; never show it empty. Say what
  the project does not record yet.
- **Closed is closed.** Struck-through items, `Status: CLOSED`, checked boxes and superseded
  decisions stay closed. A resolved item shown as pending is worse than one left out.
- **Absence is a decision.** A record with a replacement and a reopen trigger is deliberate. Show it
  under Decisions, never as a gap.
- **Generated files are renderings.** If the collector reports a source as generated, show its
  generation date and do not claim it is fresher.
- **Same URL.** Publish to a stable path, `<scratchpad>/<project>-progress.html`. If a dashboard for
  this project already exists, find it with the Artifact tool's `action: "list"`, read it, and
  publish with its `url` so the reader's link keeps working.

## Steps

1. **Collect.**

   ```bash
   node <skill-dir>/scripts/collect.mjs <repo-path> > <scratchpad>/progress-state.json
   ```

   Flags: `--fast` (local files only: no GitHub, no per-file git history, no refresh command;
   about 0.2 s), `--run-refresh` (run the manifest's `refresh` command; only after the user says
   yes), `--no-gh` (skip GitHub only), `--profile` (timings to stderr), `--json-only` (no stderr
   notes), `--self-test` (run the fixtures instead of a repo).

   The collector is read-only and runs out of process. It never touches the target project's files,
   dependencies, build or git state, and never runs a command the manifest did not declare. Use
   `--fast` for a quick mid-session answer and full mode (about 2 s with GitHub) for the published
   page. It reads `.claude/progress.json` if present (`references/manifest.md`) and shape-detects
   the rest. Read the whole JSON before writing anything.

   A manifest `refresh` is a shell command from the target repo. When `roadmap.refreshed` is
   `false`, show the user the command (`roadmap.refresh`) and ask before running it. On a yes,
   collect again with `--run-refresh`. Otherwise build from the roadmap as it is and say it was not
   refreshed.

   The floor is a git repo. If `warnings` says it is not one, stop and say so. A git repo with no
   decision or roadmap records gets a short page from git and GitHub alone.
2. **Pick the mode.** If the JSON has a `stakeholder` block, follow **Stakeholder mode** below
   instead of steps 3 and 4.
3. **Judge.** The collector is deterministic; the judgement is yours.
   - **Headline**, a fixed skeleton in your words:
     `[current phase and what's left] ; [staleness verdict] with [N] items waiting on people.` The
     phase is `phases[].current`. The verdict is `staleness.verdict` (active, quiet, stalled,
     dormant); use the word.
   - **Waiting on people:** `humanItems`, already ranked blocks-first (phase exit, then decision,
     then review and other), then by age, grouped by the person named in `owner`. A green, unmerged
     pull request is one; so is an open gate, an open question with a person on it, an unchecked
     manual action.
   - **Phases:** `phases[]`, with criteria counts where the roadmap has exit criteria.
   - **What's quietly wrong:** `notes.dataQuality` (unmapped vocabulary, a phase referenced but not
     defined, a decision file with no status) goes on the page. `notes.config` goes to the terminal.
4. **Write the page.** Order and density are the design. Always open on the first screen:
   1. **Masthead:** project, branch and commit, phase N of M; the headline; a two-line lede; both
      stamps (*generated at* and *last moved*, date and time, with the age in words).
   2. **Waiting on people:** grouped by person, a severity stripe by what it blocks, age on the right.
   3. **Phases:** one row per phase, the current one marked; a criteria bar when criteria exist, a
      status pill otherwise.

   Collapsed under their heading with a count (native `<details>`, no script):

   4. **Decisions:** tiles by canonical status; recent and unsettled rows; deliberate absences with
      their replacement and reopen trigger.
   5. **In flight:** pull requests with CI state and what they relate to; issue counts.
   6. **Momentum:** the last 14 days from git log, changelog and session notes, newest first, each
      line tagged with its source; a one-line cadence note.
   7. **Capabilities:** only when the manifest opts in: agents, skills, `AGENTS.md`, with "new since
      last release".
   8. **Sources:** every source with how it was found (manifest, shape, origin, default), its shape
      and when it last changed; then the data-quality notes.

   Semantic colour is for state (good, warning, critical), separate from the accent.
5. **Publish.** Load `artifact-design`, write the page and publish it with the Artifact tool, by the
   same-URL rule.

## Stakeholder mode

When `.claude/progress.json` sets `"audience": "stakeholder"`, the page is for someone who does not
read code. The collector adds a `stakeholder` block with everything joined; build the page from it.

One short static page: nothing folded, no script, light and dark mode, readable on a phone. Title:
`stakeholder.title`. Top to bottom:

1. **Headline**, from `stakeholder.headline`: "Phase 1 of 4: <plain phase sentence>"
   (`phase.number`, `phase.of`, `phase.plain`); "3 of 10 steps done" (`steps`); the activity word
   (`activity`); "updated <date>" (`updated`). Leave out any part that is `null` or has a total of 0;
   never "0 of 0 steps done". If `phase` is `null` and every journey state is `done`, say the
   project has finished its phases.
2. **The journey:** `stakeholder.journey`, every phase in order, marked done, now or next, each with
   its plain sentence. A `null` state reads "not recorded".
3. **This phase:** `thisPhase.steps`, each with its status (done, in progress, not started; `null`
   reads "status not recorded"). Then "exit checks: N of M at target" from `thisPhase.exitChecks`
   (`atTarget` of `total`), and one plain line on which checks are left, by their plain names, and
   any manual check not done (`manualOpen`). If `exitChecks` is `null`, leave the line out.
4. **Recent milestones:** `stakeholder.milestones` (up to five), the date and the heading in plain
   words.
5. **Key decisions:** `stakeholder.decisions` (up to five, latest accepted), the date and one plain
   sentence each.
6. **Blockers:** only items in `stakeholder.blockers` waiting on a person and blocking the current
   phase. The collector already dropped items that name only another phase; judge the rest by title
   and what they block.

Plain-language rules, on top of the rules for every page:

- **The glossary is used verbatim.** An item with `plain` is printed exactly as the user wrote it.
- **No codes, ids or file names**: no commit ids, file names, ticket numbers or decision ids anywhere,
  including the lines you reword. The raw titles carry them; your wording drops them.
- **No entry, no code.** An item with `plain: null` gets a short plain rewording on the page and goes
  on the *wording pending* list in the terminal: `stakeholder.wordingPending` (kind, key, raw text)
  plus anything else you reworded. The key is what the user adds under `plain` in the manifest.
- **No scores.** No progress bar from step counts, no score out of 100. `exitCriteria.overall` stays
  off this page.
- **Notes go to the terminal.** `notes.dataQuality` and `notes.config` are for the user, not the
  reader. There is no sources section.

**The activity word.** `stakeholder.activity.word` counts days since the latest dated CHANGELOG entry
(a milestone), not the latest commit: **Moving** under `quietDays` (default 14), **Quiet** up to and
including `stalledDays` (default 30), **Stalled** beyond. A project that commits daily but has
shipped nothing for five weeks is stalled to a stakeholder. With no dated entry there is no word:
leave it off and say why in the terminal.

## Fixtures

`fixtures/` holds one small repo per format family the detectors support (prose ADR, frontmatter
decision note, line-per-node design graph, markdown table graph, phase headings with exit criteria,
milestone table, generated requirement roadmap, checkbox backlog, per-file sessions), plus
stakeholder mode with a valid exit-criteria file, an invalid one, and a folder in its place.
`"$now"` in an `expect.json` pins the clock in local time; those fixtures run again at UTC+14 and
UTC−12. `--self-test` runs them all, checks in a scratch git repo that no file name reaches a shell,
and fails loudly. Add a fixture before adding a detector.

**Reply:** the page's link; then the headline; then, in stakeholder mode, the wording-pending list;
then the terminal notes (`notes.config`, and whether the roadmap was refreshed).
