# Working in this repo

This is the source of the `busy-office` Claude Code plugin (marketplace `busy-office-ai-skills`,
GitHub `Busy-Office/ai-skills`). A change here reaches every project that installs the plugin.

## What belongs here

- Skills that are reusable across projects. A skill that names one repo's paths or rules lives in
  that repo, not here.
- Nothing a project's CI or landing gate depends on. Gates must run with no plugin installed.
- Before adding a skill, check that no skill here already does the job.

## How the skills fit

- `start` routes a task to a playbook in `skills/start/playbooks/` (plain
  files: a stance line, numbered steps naming skills, a **Reply:** line). Playbooks stay
  project-neutral; a repository's own step is written "the repository's own step, if it has one
  (e.g. …)". A step a repository may override carries a named slot (`@pre-build`, `@verify`,
  `@review-extra`, `@pre-land`, `@land`). This repository's own release playbook is
  `.agents/playbooks/plugin-release.md`.
- Naming: every skill is named in plain words a user would say for the job, most of them a verb
  and its object (`check-impact`, `write-spec`, `run-agents`, `fix-for-good`), some a phrase
  (`in-your-own-words`, `how-i-work`, `lessons-learned`). Mode names are plain words too
  (`prioritize#next`, `run-agents#brief`). `rules` is a reference pack, never a command.
- Five layers: entry (`start`, `explain`, `check-impact`, `review`, `lessons-learned`), playbooks, tool
  skills plus the `rules` pack, reflect (`lessons-learned`, `fix-for-good`, `tidy-skills`,
  `how-i-work`), and `decide` across all of them. Optional: a second opinion through the adapter
  contract (`decide#second-opinion`).
- The marketplace ships two plugins. `busy-office` (this root) never depends on the second:
  `busy-office-jev` (`plugins/busy-office-jev/`, its own manifest, hook, settings and `bin/jev`)
  is an optional adapter. Nothing in `skills/` names its commands; its skill maps them to the contract.
- A rule two skills need lives once, as a file in `skills/rules/references/` (about 25 lines:
  Apply when, the rule, why, the sign you skipped it), listed in `skills/rules/SKILL.md`. Other
  skills name it in one line as `rules#<rule>` and keep only what is particular to them.
- A skill with modes keeps each in its own folder, `skills/<skill>/<mode>/MODE.md`, with that mode's
  scripts, references, evals and fixtures beside it; its `SKILL.md` is a short table of modes.
  Anything named `<skill>#<part>` resolves to a `references/<part>.md`, a `<part>/MODE.md` or a
  `## <part>` section, and `evals/consistency.mjs` checks that it does.
- Business knowledge never lives here or in a skill's text: it sits in separate knowledge repositories
  that `manage-knowledge` reads as data. `skills/manage-knowledge/scripts/validate.mjs` is the master copy
  of the card validator; a knowledge repository carries an identical copy for its own gate.
- A project's look lives in its own `.agents/local/ui-contract.json`, never here. `design-ui` stays
  framework-neutral: it names no stack a project must use, and running the app stays with `verify-app`.
- Frontmatter is `name` and `description`, plus `disable-model-invocation: true` on every skill
  except the five entry skills. Those five descriptions are all that loads at startup and stay
  within 2,000 characters; `evals/visibility-check.mjs` enforces both. `MODE.md` and rule files
  have no frontmatter.

## Trying a change

Load the working copy for one session; it replaces the installed plugin for that session only:

    claude --plugin-dir <this checkout>

On a machine where the plugin is installed, do not symlink a skill from this repo into
`~/.claude/skills`. The link silently overrides the released copy, and the two drift apart. (The
single-skill symlink in the README is for people who do not install the plugin.)

## Checks

    node --test plugins/busy-office-jev/skills/jev/test/   # the companion's jev suite; needs no key or network
    node --test skills/start/scripts/   # the project-playbook check
    node --test skills/write-spec/scripts/  # the rule-to-test check
    node --test skills/manage-knowledge/scripts/  # knowledge lookup, mounts, and the card validator
    node --test skills/design-ui/scripts/  # the UI contract and the drift check
    node --test evals/shell-safety.test.mjs  # a repository's names and settings never run a command
    node evals/consistency.mjs       # the collectors agree; every named skill exists (its header says where it looks)
    node evals/visibility-check.mjs  # only the five entry skills load at startup, within 2,000 description chars
    node evals/visibility-check.mjs --self-test  # the visibility check fails when it should
    node --test scripts/sync.test.mjs    # sync, check-sync and promote on throwaway repositories
    node evals/privacy-scan.mjs --self-test  # the privacy scan catches paths, secrets, deny-listed names
    node evals/privacy-scan.mjs --skip-tests .   # nothing private ships, companion included

Run them one at a time (`rules#guard-the-machine`).

## Releasing

The repo-local playbook `.agents/playbooks/plugin-release.md` is the general shape; these are this
repository's steps.

1. Work on a branch. Bump `version` in `.claude-plugin/plugin.json`,
   `plugins/busy-office-jev/.claude-plugin/plugin.json` and in all three places in
   `.claude-plugin/marketplace.json`; the five must match. Add the version's entry to
   `CHANGELOG.md`.
2. Run the checks above.
3. Commit as `<version>: <what changed>`, rebased onto `main`. The rebase moved the tip → run
   the checks again on it.
4. Ask the owner one yes/no naming the version and the tip: a release publishes to everyone who has
   the plugin. Not asked (owner, 2026-12-20) when `how-i-work` predicts yes at 0.8 or more and the
   release is a fix, a measurement, a document or an addition the next release can undo; report the
   prediction and why. Always asked: removing or breaking what users rely on, widening what a tool
   may do or send, keys, licenses, pricing, a new direction.
5. On the yes or that prediction, for that tip: fast-forward `main`, tag `busy-office--v<version>`,
   push `main` and the tag.
6. Update the installed copy and restart the session:

       claude plugin marketplace update busy-office-ai-skills
       claude plugin update busy-office@busy-office-ai-skills

7. With the companion installed, run `jev` once. Its startup hook re-points `~/.local/bin/jev` at
   the new version; `jev link` re-creates it if it did not. The companion's version in
   companion's version moves with the core version (step 1).
