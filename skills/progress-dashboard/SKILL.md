---
name: progress-dashboard
description: "Load when someone asks how a git project is going: \"where are we\", \"what's blocked\", \"what's waiting on me\", \"what's left\", a status update or a refreshed status page. Builds one page from the project's records. Not for lessons learned (retro), loop cost or loop design reviews."
---

# Progress dashboard

One page that tells a reader three things before they scroll: where the project stands, what is
waiting on a person, and whether work has stalled. A script gathers the facts; you judge and write.

## Rules for every page

- **Every number gets a sentence.** Write "14 accepted, 3 proposed, two of them stuck on one
  question", not "14 / 3". Say the conclusion the data supports.
- **No made-up percentages.** Show criteria counts when the project has them. Otherwise show status.
- **Empty sections go.** Drop a section with nothing in it. Say which records the project does not
  keep yet.
- **Closed stays closed.** A struck-through line, `Status: CLOSED`, a checked box or a superseded
  decision is done. Showing a resolved item as pending is worse than leaving it out.
- **A deliberate absence is a decision.** A record that names a replacement and a reopen trigger goes
  under Decisions, never under gaps.
- **A generated file is only as fresh as its generation.** When the collector marks a source as
  generated, show its generation date and claim nothing newer.
- **Keep the link stable.** Write to `<scratchpad>/<project>-progress.html`; step 5 publishes it to
  the same link each time.

## Steps

1. **Collect the facts.**

   ```bash
   node <skill-dir>/scripts/collect.mjs <repo-path> > <scratchpad>/progress-state.json
   ```

   Flags: `--fast` (local files only: no GitHub, no per-file history, no refresh), `--no-gh` (skip
   GitHub), `--run-refresh` (run the manifest's `refresh` command), `--profile` (timings to stderr),
   `--json-only` (no stderr notes), `--self-test` (run the fixtures).

   The script only reads. It never changes the target repo, its dependencies or its git state, and
   runs no command the manifest does not declare. Use `--fast` for a quick answer mid-task and the
   full run for a published page. It reads `.claude/progress.json` when present
   (`references/manifest.md`) and detects everything else by shape.

   When `roadmap.refreshed` is `false`, show the user the `roadmap.refresh` command and ask before
   running it. On a yes, collect again with `--run-refresh`. On a no, use the roadmap as it is and say
   it was not refreshed.

   If `warnings` says the path is not a git repo, stop and say so. A git repo with no plans or
   decision records still gets a short page from git and GitHub.

   **Done when:** you have read the whole JSON.
2. **Pick the page.** A `stakeholder` block in the JSON means follow **Stakeholder page** below and
   skip steps 3 and 4. **Done when:** you know which page you are building.
3. **Judge.**
   - **Headline**, always this shape, in your words:
     `[current phase and what is left]; [verdict] with [N] items waiting on people.` The phase is
     `phases[].current`. The verdict is the word in `staleness.verdict`: active, quiet, stalled or
     dormant.
   - **Waiting on people:** `humanItems`, already ranked (blocks a phase exit, then a decision, then
     review and the rest, then by age). Group them by `owner`. A green unmerged pull request, an open
     sign-off, an open question with a named person and an unchecked manual task all count.
   - **Phases:** `phases[]`, with criteria counts where exit criteria exist.
   - **Quiet problems:** `notes.dataQuality` (unknown status words, a phase named but never defined,
     a decision file with no status) goes on the page. `notes.config` goes to the terminal only.

   **Done when:** the headline is written and every human item has a group.
4. **Write the page.** Order is the design. The first screen always holds:
   1. **Masthead:** project, branch and commit, phase N of M, the headline, a two-line lede, and two
      stamps (generated at, last moved), each with date, time and age in words.
   2. **Waiting on people:** grouped by person, a severity stripe for what each item blocks, age on
      the right.
   3. **Phases:** one row each, the current one marked; a criteria bar where criteria exist, a status
      pill otherwise.

   Below, each folded under its heading with a count (native `<details>`, no script):

   4. **Decisions:** tiles per status, recent and unsettled rows, deliberate absences with their
      replacement and reopen trigger.
   5. **In flight:** pull requests with CI state and what they relate to; issue counts.
   6. **Momentum:** the last 14 days from git log, changelog and session notes, newest first, each line
      tagged with its source, plus one line on cadence.
   7. **Capabilities:** only when the manifest opts in: agents, skills, `AGENTS.md`, and what is new
      since the last release.
   8. **Sources:** each source, how it was found (manifest, shape, origin, default), its shape and last
      change; then the data-quality notes.

   Use color for state (good, warning, critical) and keep it apart from the accent color. **Done when:**
   every first-screen block is filled or dropped by the empty-section rule.
5. **Publish.** If this project already has a dashboard, find it with the Artifact tool
   (`action: "list"`), read it, and publish to its `url`; otherwise publish a new one. Load
   `artifact-design` first when the host has it. No Artifact tool: leave the page at
   `<scratchpad>/<project>-progress.html` and reply with its path.
   **Done when:** the page opens at its link, or its path is given.

## Stakeholder page

Built when `.claude/progress.json` sets `"audience": "stakeholder"`. The reader does not read code.
Build only from the `stakeholder` block. One short static page: nothing folded, no script, light and
dark mode, fits a phone. Title: `stakeholder.title`. Top to bottom:

1. **Headline** from `stakeholder.headline`: "Phase 1 of 4: <plain phase sentence>" (`phase.number`,
   `phase.of`, `phase.plain`), "3 of 10 steps done" (`steps`), the activity word, "updated <date>".
   Drop any part that is `null` or has a total of 0; never write "0 of 0". If `phase` is `null` and
   every journey state is `done`, say the project has finished its phases.
2. **The journey:** every phase in `stakeholder.journey` in order, marked done, now or next, each with
   its plain sentence. A `null` state reads "not recorded".
3. **This phase:** each step in `thisPhase.steps` with its status (done, in progress, not started;
   `null` reads "status not recorded"). Then "exit checks: N of M at target" from
   `thisPhase.exitChecks` (`atTarget` of `total`) and one plain line naming the checks still open and
   any manual check not done (`manualOpen`). Leave the line out when `exitChecks` is `null`.
4. **Recent milestones:** up to five from `stakeholder.milestones`, date and heading in plain words.
5. **Key decisions:** up to five from `stakeholder.decisions`, date and one plain sentence each.
6. **Blockers:** only items in `stakeholder.blockers` that wait on a person and block the current
   phase. The collector has already dropped items that name only another phase; judge the rest by
   title and what they block.

Wording rules, on top of the rules for every page:

- **Use the glossary as written.** An item with `plain` is printed exactly as the user wrote it.
- **No codes anywhere:** no commit ids, file names, ticket numbers or decision ids, including in lines
  you reword.
- **Reword what has no entry.** An item with `plain: null` gets a short plain rewording on the page and
  goes on the wording-pending list in the terminal: `stakeholder.wordingPending` (kind, key, raw
  text) plus anything else you reworded. The key is what the user adds under `plain`.
- **No scores.** No progress bar from step counts, no score out of 100, no `exitCriteria.overall`.
- **Notes stay in the terminal.** `notes.dataQuality` and `notes.config` go to the user, not the
  reader. No sources section.

**The activity word** (`stakeholder.activity.word`) counts days since the latest dated changelog
entry, not the latest commit: **Moving** under `quietDays` (default 14), **Quiet** up to and including
`stalledDays` (default 30), **Stalled** beyond. A project that commits daily but has shipped nothing
in five weeks is stalled to a stakeholder. With no dated entry there is no word: leave it off and say
why in the terminal.

## Fixtures

`fixtures/` holds one small repo per record format the collector detects, plus stakeholder repos
with a valid exit-criteria file, an invalid one and a folder in its place. `"$now"` in an
`expect.json` pins the clock in local time; those fixtures also run at UTC+14 and UTC-12.
`--self-test` runs them all and checks in a scratch git repo that no file name reaches a shell. Add
a fixture before you add a detector.

**Reply:** the page link; the headline; in stakeholder mode, the wording-pending list; then the
terminal notes (`notes.config`, and whether the roadmap was refreshed).
