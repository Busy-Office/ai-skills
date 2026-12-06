---
name: automate-me
description: "Run only when the user types \"automate me\", \"learn how I work\" or \"learn how I decide\". Reads feedback memories, the decision log, retro lessons, the questions the user refused and repeated session patterns, then drafts a \"How I work\" section for ~/.claude/CLAUDE.md, written only once the user approves the diff. Not for project goals or one repository's rules."
disable-model-invocation: true
---

# Automate me

The user runs this on purpose; nothing else calls it. It produces one thing: a short **"How I
work"** section in the user's global `~/.claude/CLAUDE.md`, which every session in every project
loads. It is not for a project's goals (`sharpen-intent`), one repository's rules (that
repository's own instructions) or one narrow workflow (a regular skill).

Everything it reads is the user's own local data. Nothing leaves the machine, and nothing is
written until the user approves the exact diff.

## Steps

1. **Find what exists.** Read `~/.claude/CLAUDE.md`. A section that already does this job, under
   any heading, makes this run an **update**: read only sessions newer than the file, ask what
   changed, and edit the section in place.
   **Done when:** you know whether this is a first draft or an update.
2. **Read the feedback memories.** Claude Code keeps per-project notes in
   `~/.claude/projects/*/memory/*.md`. Take the ones with `type: feedback` in their frontmatter:
   each is a correction the user already made. One seen in two or more projects is about the
   person. One that names a repository's path, command or branch belongs to that repository.
   Keep the rule, drop the story: no project, path or person goes into the draft.
   **Done when:** each memory is marked person, repository or calibration.
3. **Read the retro lessons.** `~/.claude/retro-lessons.md` holds the lessons about the user that
   the user accepted through `retro`, one per line. Each line is one source. A missing file is
   normal. A mistake repeated inside one repository goes to `correct`, not here.
   **Done when:** each line is counted as a source or set aside.
4. **Score the decision log.** Run
   `node <skill-dir>/scripts/decisions.mjs --reserve <kinds the user also keeps>`; the default log
   is `~/.claude/decision-log.jsonl`, and only the current repository's lines are scored (a
   decision is specific to its context; `--all-repos` only to inspect). The reserved kinds are
   owned by `principle-decide-at-the-right-level`; the schema, the kinds' log slugs and the
   graduation thresholds are in [references/decision-log.md](references/decision-log.md). A missing
   log is normal on a first run.
   Use the statuses the script prints, as they are:
   - `may-settle`: propose "settle and report afterwards". Read the kind's `tripwire` line first;
     if the prediction never differed from the recommendation, say so or hold the kind back.
   - A kind already settled that now reads `ask`: propose taking it off the settled list.
   - `reserved`: never proposed, whatever its record.
   - A correction kind with `propose: true`: one operational rule, written from its notes.

   A thin log the user wants filled: offer `node <skill-dir>/scripts/backfill.mjs <session.jsonl>`
   on sessions they name. It prints unscored lines for them to review, label and append.
   **Done when:** every kind has its printed status and a proposal or none.
5. **Read how the user decides.** Answers show what they chose; the questions they refused show how
   they think. Run `node <skill-dir>/scripts/asks.mjs` for the count: questions per day, and the
   share met with the user's own words, a skip or a denial. Then
   `node <skill-dir>/scripts/asks.mjs --pairs` and read every question not met with a listed option.
   For each, name the move the user made instead of choosing (asked for the evidence, questioned the
   premise, asked for less, asked for a loop, handed the decision back) and what the agent should
   have done before asking. That text stays on this machine. The moves go to the repository's own
   skill for how the user decides, if they keep one, shown as a diff; never to
   `~/.claude/CLAUDE.md`.
   **Done when:** the two numbers are shown, and each move kept is seen on **two or more days**.
6. **Mine recent sessions for repeats.** Transcripts live in
   `~/.claude/projects/<encoded-cwd>/*.jsonl` (every non-alphanumeric character of the working
   directory becomes `-`). Read the current workspace only, unless the user asks for more: other
   workspaces hold unrelated private work. For many sessions, split them across cheaper subagents
   within `principle-guard-the-machine`. Look for response style, what the user lets an agent do
   unasked, what proof "done" needs, delegation, the git and release flow, and recurring
   corrections.
   **Done when:** each signal kept is seen in **two or more sessions**; lone signals are dropped.
7. **Ask at most two questions, only on what the evidence leaves open.** Mining misses intent
   that has not come up yet; what the evidence settles is not asked. Use
   `AskUserQuestion`: three to five options each, one marked recommended. Good topics: which
   proposed rules to keep, which kinds the user reserves, whether to keep a decision log.
   **Done when:** the answers are in.
8. **Sort person from repository.** Rules about how the user works anywhere go to
   `~/.claude/CLAUDE.md`. Anything naming one repository's path, command, branch or tool is listed
   in the reply with its source and **not written**; the user carries it to that repository.
   How far to trust a judge or a test suite is calibration of the tool, not the user: leave it out.
   **Done when:** every kept signal has a destination.
9. **Draft, show the diff, write on yes.** Draft from
   [references/how-i-work.md](references/how-i-work.md). Show it as a unified diff against the
   current file, in the shape of [references/report-template.md](references/report-template.md).
   Cut on every round. Write only after the user approves that exact diff; if they edit it, show the
   new diff first.
   **Done when:** the user approved and the file is written, or declined and nothing is.
10. **Check it reads like them.** Ask whether every line is one they would say yes to, and what is
   missing.
   **Done when:** the user confirms or names the gap.

## Writing rules

- **Two sources before a rule.** Stated once and contradicted once is noise. The self-check block
  is the only default.
- **Operational.** Each line is something an agent can do or check. No metaphors.
- **Name, don't paste.** A skill or document the user relies on appears by name.
- **Only what is not default.** "Communicate clearly" is not a rule; "Lead with the answer" is.
- **Generic names.** "Me" in the user's file. No projects, colleagues or repository paths.

**Reply:** the report in `references/report-template.md`: signals with sources and verdicts,
decision-log proposals, repository rules, the questions, the diff, and a receipt saying what was
written (nothing before approval).

---

Adapted from pstack's `automate-me` (MIT, © 2026 Lauren Tan; Claude Code port © 2026 Michael Denyer); see [NOTICE.md](../../NOTICE.md).
