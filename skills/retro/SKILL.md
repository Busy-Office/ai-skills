---
name: retro
description: "Use for /retro, \"what did we learn\", \"retro this session\" or a milestone or date-range retro: reads this project's session transcripts and commits, traces each finding to a moment, and proposes where each lesson goes (a check, a review lens, a skill edit, the user's profile). Proposes; never applies."
---

# Retro

One learner, two scopes. It proposes changes and applies none: a skill edit waits for the user's
yes, bundled into the next release question.

**Runs** when the user types `/retro`. Offer it at the end of `goal-run`, `milestone-close` and
`pause-safely`, and after the user corrects you twice in one session.

## Scope

- **Session** (the default): this session's transcript.
- **Period** (`/retro milestone`, or a date range): every session and commit in the period. Costs
  come from `loop-economist` (`runs.mjs --since`).

Transcripts are read only from this project's directory, `~/.claude/projects/<the project path with every
character that is not a letter or digit replaced by ->/`, and the same for its worktrees' paths, never another project's. The session is the newest `*.jsonl` there, or the one
whose id this session reports. Bulk reading goes to subagents (`principle-guard-the-context-window`).

A lesson proposed for a shared skill is written in generic words: no project names, no quoted
transcript text, "the user" for the person.

## Steps

1. **Pre-screen, cheaply.** Count the user's corrections, overturned decisions and retries (the
   same command or edit repeated after a failure). All zero, and nothing in the period went red →
   say so in one line and stop.
2. **Read in parallel**, three fresh readers (`principle-fresh-reviewer`), each handed the
   transcript paths, the commit range and these rules, not your view:
   - **judgment:** where a decision went wrong or the user had to step in;
   - **tooling:** slow, failing, repeated or expensive tool use, missing access, missing guardrails;
   - **what nobody raised:** the work that went quietly worse than it looks.
3. **Trace or drop.** Every finding names its moment: a transcript file and line, or a commit sha.
   No moment → drop it.
4. **Classify.** **Mechanical** (a machine can catch it) → propose a check; once seen twice, via
   `busy-office:correct`.
   **Judgment** → prose, in a review lens, not prose an implementer must read
   (`principle-encode-lessons-in-structure`).
5. **Route and place**, by what the lesson is about:
   - the work in general → a proposed edit to a busy-office skill;
   - this project → the project's own skill or `AGENTS.md`;
   - the user → a line in `~/.claude/retro-lessons.md` (one lesson per line), which
     `busy-office:automate-me` reads;
   - a mistake seen twice → `busy-office:correct`.

   Then pick the destination from the table below.
6. **Combine.** One combiner merges the readers' findings, removes duplicates, and sorts each into
   **Accepted** (traced, routed, with a destination), **Rejected** (with the reason) or **Backlog**
   (real but not worth a change now).
7. **Propose.** Show the Accepted list with each exact edit. Apply nothing. On the user's yes, a
   project change becomes a normal task; a skill edit joins the next release; a user lesson is
   written to `~/.claude/retro-lessons.md`.

## Destinations

| the lesson needs | destination |
|---|---|
| to be seen when it matters | a one-line pointer in a file the agent already reads at that step |
| to be enforced | a check in the gate (`busy-office:correct`) |
| a reviewer's judgment | a standard in a review lens (`busy-office:review`) |
| less noise at start | steering moved out of a long `AGENTS.md` or `CLAUDE.md` into the skill or check it belongs to |
| less cost | a streamlined expensive tool or command, or a preamble cut (`loop-economist`) |
| nothing | delete the no-op line that did not change behavior |
| more reach | wider access, e.g. a log written to a file the agent can read |

A repository with no guardrails (no pre-commit hook, and no CI that runs lint, typecheck and tests)
is a finding by itself, with its own destination: the check.

## Reply

**Session:** the pre-screen counts, then Accepted (finding · moment · class · destination · exact
edit), Rejected and Backlog, one line each.

**Period:** one page, in this order: what shipped (from git), what it cost (from
`loop-economist`), what went wrong, what worked, and the actions, each with its destination. Every
line traces to a moment.

Idea credit: after aihero.dev's `/retro` (see NOTICE.md).
