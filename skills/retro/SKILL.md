---
name: retro
description: "Use for /retro, \"what did we learn\", \"retro this session\", or a milestone or date-range retro. Ties each finding in the transcripts and commits to a moment and proposes where each lesson goes. Not for one known mistake (correct) or where the project stands (progress-dashboard)."
---

# Retro

Learns from finished work and proposes changes. It applies none until the user says yes.

**Run it** on `/retro`, at every milestone close (`milestone-close`) and at every slice close (a
`factory-slice` that landed or stopped on a rule). The pre-screen (step 1) ends a clean one in one
line, so a slice with no corrections, retries or failures costs almost nothing. **Offer it** after
the user corrects you twice in one session, and on `pause-safely`.

## Scope

- **Session** (default): the current session's transcript.
- **Period** (`/retro milestone` or a date range): every session and commit in that window. Take
  the costs from `loop-audit#economist` (its `runs.mjs --since`).

Which transcripts to read, and how: `principles-control#guard-the-context-window`. The current session is
the newest `*.jsonl` in this project's folder, or the one matching this session's id.

A lesson for a shared skill uses generic words: no project names, no quoted transcript text, "the
user" for the person.

## Steps

1. **Pre-screen.** Count the user's corrections, overturned decisions, refused questions (met with
   the user's own words, a skip or a denial:
   `node <plugin-dir>/skills/user-prefs/scripts/asks.mjs`) and retries (the same command or edit
   repeated after a failure). If all are zero and nothing in the period failed, say so in one line
   and stop. **Done when:** the four counts are shown.
2. **Read with three fresh readers** in parallel (`principles-verify#fresh-reviewer`). Give each the
   transcript paths, the commit range and these rules, not your view.
   - **Judgment:** where a decision went wrong or the user had to step in. For each refused
     question: the move the user made instead of choosing, and what would have settled it unasked.
   - **Tooling:** slow, failing, repeated or costly tool use; missing access or guardrails.
   - **Unraised:** work quietly worse than it looks.

   **Done when:** all three have reported.
3. **Tie each finding to a moment**: a transcript file and line, or a commit sha. No moment → drop
   it. **Done when:** every kept finding has one.
4. **Classify.** A machine could catch it → **mechanical**: propose a check (a second sighting
   goes to `busy-office:correct`). Otherwise → **judgment**: propose a standard in a review lens,
   not prose an implementer must read (`principles-output#encode-lessons-in-structure`).
5. **Route.** What the lesson is about decides its owner:
   - work in general → an edit to a shared skill;
   - this project → the project's own skill or `AGENTS.md`;
   - the user → one line in `~/.claude/retro-lessons.md` (one lesson per line; `user-prefs` reads
     it);
   - a mistake seen twice → `busy-office:correct`.

   Then pick its form from the table below. **Done when:** each finding has a class, owner and form.
6. **Combine.** One combiner merges the readers' findings, drops duplicates, orders them most
   costly first (a quiet, expensive mistake outranks a loud, cheap one) and sorts each into
   **Accepted** (tied, routed, placed), **Rejected** (with why) or **Backlog** (real, not
   worth changing now). **Done when:** each finding sits in one list.
7. **Propose.** Show each Accepted item with its exact edit, unasked. On a yes, a project change
   becomes a task, a skill edit joins that skill's next release, and a user lesson is appended to
   `~/.claude/retro-lessons.md`. **Done when:** the list is shown.
8. **Record candidates.** Where the repository keeps `.agents/local/`, append each Accepted
   finding about the work (not the user) to `.agents/local/feedback.jsonl` as a `candidate` row:
   an observation, never an instruction, tied to its moment ([references/feedback-ledger.md](references/feedback-ledger.md)).
   It changes no behavior; creating the folder waits for a yes. A period retro also runs the
   ledger's recheck: each promoted row past its `recheck_after` gets `recurred` set from the
   commits and transcripts since. **Done when:** each candidate and recheck has its line, or the
   reply says the repository keeps no ledger.

## Forms

| the lesson needs | put it in |
|---|---|
| to be seen when it matters | a one-line pointer in a file the agent already reads at that step |
| to be enforced | a check in the gate (`busy-office:correct`) |
| a reviewer's judgment | a standard in a review lens (`busy-office:review`) |
| a lighter start | steering moved from a long `AGENTS.md` or `CLAUDE.md` into the skill or check that owns it |
| a lower cost | a leaner command or tool, or a shorter preamble (`loop-audit#economist`) |
| nothing | deletion of the line that changed no behavior |
| more reach | wider access, such as a log the agent can read |

A repository with no guardrails (no pre-commit hook, no CI running lint, typecheck and tests) is a
finding on its own; its form is a check.
A check that exists but is not wired in is connected, not rebuilt. A rule for the user goes into
their global instructions only when no skill or check can hold it: that file loads in every session.

**Reply:** Session: the four counts, then Accepted (finding · moment · class · owner · exact
edit), Rejected and Backlog, one line each, and the ledger rows written. Period: one page: what shipped (git), what it cost
(`loop-audit#economist`), what went wrong, what worked, and the actions with owners; each line names its
moment.

Idea credit: after aihero.dev's `/retro` (see NOTICE.md).
