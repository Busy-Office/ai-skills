---
name: automate-me
description: "Run by the user only, for \"automate me\" or \"learn how I work\". Learns how the user works and decides from feedback memories, a local decision log, lessons from retro, repeated session patterns and one or two questions, then writes a \"How I work\" section in ~/.claude/CLAUDE.md after the user approves the diff."
disable-model-invocation: true
---

# Automate me

**Use it** when the user runs it ("automate me", "learn how I work"). No playbook calls it. Not for a
project's purpose or objectives (`sharpen-intent`), one repository's rules, a task-specific skill
(write that skill directly) or one narrow workflow (a regular skill, or one line in the repository's
instructions).

The output is a **"How I work"** section in the user's global `~/.claude/CLAUDE.md`, which Claude
Code loads in every project and session. Nothing is written until the user has seen and approved the
diff. It reads the user's own local data. None of it leaves the machine, and no step sends it to an
outside service.

## Steps

0. **Check what is there.** Read `~/.claude/CLAUDE.md`. If it already has a "How I work" section (or
   one doing the same job under another heading), this is an **update**: step 4 reads only sessions
   since the file last changed, step 5 asks what has changed or is missing, and step 7 edits the
   section in place.
1. **Feedback memories, across all projects.** Claude Code's auto-memory keeps per-project notes in
   `~/.claude/projects/*/memory/*.md`. Read the ones whose frontmatter says `type: feedback`: each is
   a correction the user already made once. A preference in two or more projects is person-level.
   One that names a repository's paths, tools or rules belongs to that repository. Take the rule,
   not the story: no project names, file paths or people go into the draft.
2. **Lessons from `retro`.** Read `~/.claude/retro-lessons.md`, where `retro` writes the lessons
   about the user that the user accepted, one per line. A missing file is normal. Each line counts
   as one source. Repeated mistakes in one repository are not
   yours: they go to `correct`.
3. **The decision log.** Run `node scripts/decisions.mjs --reserve <kinds the user also keeps>`
   (default log `~/.claude/decision-log.jsonl`). The schema, the default reserve list and the
   graduation thresholds are in [references/decision-log.md](references/decision-log.md), the one
   place they are stated. A missing log is normal on a first run.

   Scores come from the **prediction line** each decision points at, written by a fresh agent before
   the recommendation, never from the recommendation.
   - A kind with status `may-settle` may be **proposed** as "settle and report afterwards". Read its
     `tripwire` line first, and say it in the proposal when the prediction never differed from the
     recommendation.
   - A kind in the settled list that now reads `ask` goes back: propose removing it.
   - A reserved kind never moves.
   - A correction kind with `propose: true` becomes one proposed rule, written from its notes.

   If the log is thin and the user wants history in it, offer
   `node scripts/backfill.mjs <session.jsonl>` on sessions they name. It prints proposed decision
   lines (no prediction, so never scored) for them to review, label and append themselves.

   How far to trust a source of confidence (a second-opinion verdict, a test suite) is calibration,
   not the user. It never becomes one of the user's rules.
4. **Recent sessions, for repeated signals only.** Transcripts are in
   `~/.claude/projects/<encoded-cwd>/*.jsonl`, the working directory with every character that is not a letter or digit turned into `-`. Read
   the current workspace's by default. Read other workspaces only if the user asks: they hold private
   conversations from unrelated work.

   For more than a handful, run subagents over slices (for example the last two to four weeks in
   three slices) on a cheaper model, within `principle-guard-the-machine`: this is reading, not
   judgment. Give each the paths and the signals; each returns a short list of patterns with
   evidence pointers. Signals worth hunting:
   - response preferences: length, tone, format, "shorter" or "plainer" corrections;
   - autonomy: what the user lets an agent do unasked, and what they always want asked;
   - verification: what "done" means, what proof the user accepts;
   - delegation: subagents, models, parallelism;
   - process: worktrees, commits, landing, releases;
   - the corrections that recur (the six kinds in the decision log).

   Keep a signal only if it shows up in **two or more sessions**. Drop a lone signal.
5. **Ask once.** Mining misses intent that has not come up yet. Ask **one or two** multiple-choice
   questions with `AskUserQuestion`, three to five options each, each with a recommended option.
   Good first questions: which proposed rules to keep; which decision kinds the user reserves;
   whether to keep a decision log.
6. **Sort: person or repository.**

   | goes to | what |
   |---|---|
   | `~/.claude/CLAUDE.md` | how the user works and decides anywhere: style, autonomy, proof, the self-check, the decision rules |
   | that repository's own instructions | anything naming one repo's paths, commands, branches or tools |

   List the repository rules in the reply, each with its source. **Do not write them**: the user takes
   them to that repository's `CLAUDE.md` or `AGENTS.md` when they choose.
7. **Draft, show the diff, write on approval.** Draft the section from
   [references/how-i-work.md](references/how-i-work.md). The self-check is the only default; every
   other line is a proposal that needs two or more sources or the user's pick in step 5. Show it as a
   unified diff against the current `~/.claude/CLAUDE.md`, in the shape of
   `references/report-template.md`: the signals with their verdicts, the decision-log proposals, the
   repository rules, the questions, then the diff. Expect more than one round; cut on every round.
   Write the file only after the user approves that exact diff. If the user edits it, show the new
   diff before writing.

   A skill-authoring skill (for example skill-creator), if the user has one, can review the prose;
   the output here is a section of a rules file, not a skill.
8. **Check it with the user.** The output is subjective: does it read like them, did it miss
   anything, would they answer yes to every line?

## Writing rules

- **Two instances before a rule.** A preference stated once and contradicted another time is noise.
- **Operational, not clever.** Every line is something an agent can do or check. No metaphors.
- **Reference, don't inline.** A skill or document the user relies on appears by name or path.
- **Minimal sections.** A section exists only for a specific, non-default rule. "Communicate clearly"
  is not a section; "Lead with the answer; tables when comparing options" is. No process rules worth
  writing down means no process subsection.
- **Generic names.** "The user" in skills; "me" in the user's own file. No project names, no
  colleagues, no paths into one repository.

**Reply:** `references/report-template.md`: the signals with verdicts and sources, the decision-log
proposals, the repository rules, the questions, the diff, and a receipt of what was written (nothing,
until the user approves).

---

Adapted from pstack's `automate-me` (MIT, © 2026 Lauren Tan; Claude Code port © 2026 Michael Denyer); see [NOTICE.md](../../NOTICE.md).
