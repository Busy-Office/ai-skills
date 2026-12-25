# `.claude/progress.json`: the project manifest

The manifest is optional. Without it the collector finds records by their shape. Add one to pin a
source the collector cannot be sure of, to include the capabilities section, or to change a
threshold. Every key is optional. Paths are relative to the repo root and may be globs.

```json
{
  "project": "Acme Shop",
  "decisions": ["docs/decisions/ADR-*.md", "docs/decisions/session-*/decisions.yaml"],
  "questions": ["docs/decisions/session-*/decisions.yaml"],
  "gates": ["docs/HUMAN-GATES-LOG.md"],
  "roadmap": "ROADMAP.md",
  "refresh": "rg export --out docs/ROADMAP.md",
  "backlog": ["docs/BACKLOG.md"],
  "changelog": "CHANGELOG.md",
  "sessions": ["docs/decisions/session-*/**/*.md", "wiki/meta/*-session.md"],
  "manualActions": ["MANUAL-ACTIONS.md"],
  "capabilities": true,
  "github": "your-org/your-repo",
  "staleness": { "quietDays": 7, "stalledDays": 14 },
  "vocabulary": { "parked": "deferred", "shipped": "accepted" }
}
```

| key | what it sets | default |
|---|---|---|
| `project` | display name | the repo folder name |
| `decisions` | files holding decision records (ADRs, decision notes, design-graph nodes) | found by shape under `docs/decisions`, `docs/adr`, `adr`, `ADRs`, `**/wiki/decisions`, `docs/DESIGN-GRAPH.md`, `DESIGN-GRAPH.md` |
| `questions` | files holding open questions (`OQ-` nodes, a yaml `questions:` list) | the `decisions` files |
| `gates` | logs of human sign-offs | found by shape: `docs/HUMAN-GATES-LOG.md`, `GATES.md`, `docs/GATES.md` |
| `roadmap` | the phase or milestone file | found by shape: `ROADMAP.md`, `docs/ROADMAP.md`, `PROJECT-PLAN.md`, `PLAN.md` |
| `refresh` | command that regenerates a generated roadmap; runs only with `--run-refresh`, after the user says yes | nothing runs |
| `prioritize` | checkbox task lists | found by shape: `docs/BACKLOG.md`, `BACKLOG.md`, `*-BACKLOG.md` |
| `changelog` | release notes | `CHANGELOG.md` |
| `sessions` | session or loop notes for the momentum section | found by shape: `SESSIONS.md`, `**/session-*/**/*.md`, `**/*-session.md`, `LOOPS.md` |
| `manualActions` | to-do files for people; their open items count as waiting on people | `MANUAL-ACTIONS.md` |
| `capabilities` | list agents, skills and `AGENTS.md` | `false` |
| `github` | `org/repo` for issues and pull requests | the `origin` remote |
| `staleness` | day limits for the headline verdict | quiet 7, stalled 14 |
| `vocabulary` | extra status words mapped to the standard ones | the built-in map |
| `audience` | `"engineer"` or `"stakeholder"`: which page to build | `"engineer"` |
| `title` | page title | the project name |
| `exitCriteria` | stakeholder page: path to the exit-criteria file (format below). Not `gates`, which is sign-off logs | no exit checks shown |
| `activity` | stakeholder page: `{ "quietDays": 14, "stalledDays": 30 }`, days since the latest milestone | quiet 14, stalled 30 |
| `plain` | stakeholder page: the user's plain wording, printed as written | every item listed as wording pending |

`exitCriteria`, `activity` and `plain` count only when `audience` is `"stakeholder"`. Set on an
engineer page, each earns a config note and nothing else.

## Standard status words

- Decisions: `proposed`, `accepted`, `superseded`, `rejected`, `deferred`, plus the node type `DA`
  (deliberate absence).
- Questions and gates: `open`, `closed`.
- Phases and milestones: `closed`, `current`, `next`, `planned`.
- Backlog items: `todo`, `doing`, `done`, `blocked`.

The built-in map, case-insensitive: `ratified`, `approved` → `accepted`; `parked`, `postponed` →
`deferred`; `deprecated` → `superseded`; `draft` → `proposed`; `answered`, `resolved`, `signed`,
`done`, `verified` → `closed`; `active` → `current`. Any other word is shown as written and listed as
a data-quality note.

## Staleness verdict

Days since the last commit, and whether anything waits on a person:

| days since last commit | items waiting on people | verdict |
|---|---|---|
| under quietDays | any | **active** |
| quietDays up to and including stalledDays | any | **quiet** |
| over stalledDays | some | **stalled** |
| over stalledDays | none | **dormant** |

## Stakeholder page

```json
{
  "project": "Harbour Bookings",
  "audience": "stakeholder",
  "title": "Harbour Bookings: Project Status",
  "exitCriteria": "bench/scorecard.json",
  "activity": { "quietDays": 14, "stalledDays": 30 },
  "plain": {
    "phases":   { "phase1": "Let people hold a seat on a sailing and keep it until they pay." },
    "steps":    { "1.2": "Let unpaid holds lapse on their own" },
    "criteria": { "R2": "Holds lapsing on time" }
  }
}
```

With this set, the collector adds a `stakeholder` block: `title`, `headline`, `journey`, `thisPhase`
(steps, step counts, exit checks), `milestones`, `decisions`, `activity`, `blockers`, `exitCriteria`
(file, loaded, error) and `wordingPending`. The rest of the output is the engineer output, except that
`sources` gains the exit-criteria file and `notes` gains the stakeholder notes. When the stakeholder
view finds the current phase (from the exit criteria or a heading's state), it drops the roadmap's
"no phase status markers" note, which would contradict the page.

### The `plain` glossary

| group | key | example |
|---|---|---|
| `phases` | the phase id in the exit-criteria file; `phase<number>` or the bare number also match | `"phase1"` |
| `steps` | `<phase number>.<step number>` | `"1.2"` |
| `criteria` | the exit-criteria row id | `"R2"` |

A phase value is one plain sentence; a step or criterion value is a plain name. Each is printed as
written. Every phase, every step of the current phase, and every current-phase criterion not yet at
target that lacks an entry goes into `stakeholder.wordingPending`.

### The exit-criteria file (version 1)

The project's own tooling writes it. Keep it deterministic (no timestamps, stable key order) so a
check can diff it.

```json
{
  "version": 1,
  "overall": 2.1,
  "phases": [
    {
      "id": "phase1", "number": 1, "title": "Booking core", "status": "current",
      "rows": [
        { "id": "R2", "title": "An unpaid hold expires on time", "level": 2, "target": 3, "atTarget": false, "note": "" }
      ],
      "manual": [ { "title": "The harbour master signed the capacity rules", "done": false } ]
    }
  ]
}
```

`status` is `met`, `current` or `not_met`, shown as done, now and next. `note` is text, empty when
there is none. `rows` and `manual` may be empty. `overall` is read but never shown to stakeholders.
A missing file, a folder, an unreadable file, bad JSON, another version or a wrong shape becomes a
data-quality note naming the first problems; phases then come from the roadmap and no exit checks
show.

### Steps: the roadmap's work-items table

The current phase's section of the roadmap (`## Phase <n> — …` up to the next heading of the same
level) holds a table. Its first column is the step number, and it has a `Status` column whose value
is exactly `done`, `in progress` or `not started` (any case). `done` means the step's acceptance is
met on the main branch; a merged step whose acceptance is not yet met is `in progress`. The name comes
from the `Item`, `Step`, `Name` or `Title` column. Any other status is reported and counted as unknown.

```markdown
| # | Item | Acceptance | Status |
|---|---|---|---|
| 1 | Seat model and holds | R1 at 3 | done |
| 2 | Hold expiry job | R2 at 3 | in progress |
```

Without an exit-criteria file, phases come from the roadmap headings. A heading may end with its
state: `## Phase 1 — Booking core — current` (`met`, `done`, `current`, `next`, `planned` and
similar).

### Milestones, decisions, activity, blockers

- **Milestones:** the latest five dated `##` headings in the changelog, such as
  `## 2026-09-13 — heading`, `## [1.2.0] — 2026-09-02 (summary)` or `## 1.2.0 (2026-09-02)`. Undated
  headings (`Unreleased`) are skipped.
- **Decisions:** the latest five accepted ones, dated from the record (frontmatter `date`,
  `- Session:`), else, in a full run, from the commit that added the file.
- **Activity:** days since the latest milestone, not the latest commit.

| days since the latest milestone | word |
|---|---|
| under quietDays | **Moving** |
| quietDays up to and including stalledDays | **Quiet** |
| over stalledDays | **Stalled** |
| no dated changelog entry | none; a data-quality note says why |

- **Blockers:** candidates waiting on a person that may block the current phase: open gates,
  `BLOCKED ON OWNER` lines, needs-human graph nodes, and open questions whose "blocks" names the
  current phase. An item whose title or "blocks" names other phases but not the current one is left
  out. The page shows the rest only where they block the current phase.
