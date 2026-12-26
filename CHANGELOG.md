# Changelog

## 0.42.0 — 2026-12-26

One UI contract per project, and a script that finds where the screens drift from it.

### Added
- **`design-ui`** (run by hand): sets up a project's UI contract, builds screens on it and checks them.
  It works with any framework or CSS approach and brings none of its own.
  - The contract is one file in the project, `.agents/local/ui-contract.json`: the stack, token files, one
    font, one icon pack, the shared UI layer, density, and the longest transition allowed.
  - `skills/design-ui/references/erp-ui-rules.md` holds the rules for business screens: three tiers of
    tokens, what belongs in the UI layer and what in a screen, tables, money and dates, keyboard and
    WCAG 2.2 AA, motion, and patterns that look generated.
  - `ui-check.mjs` reports `file:line` for raw colours outside the token files, icons from another pack,
    transitions that move the layout or run too long, a missing reduced-motion rule, clickable `div`s,
    images without `alt`, unlabelled inputs, inline colours and pixels, and gradient text.
  - It reads source text only, uses no packages and starts no process. A missing or outdated contract, or
    nothing to scan, exits 2 and is never a pass. Running the app stays with `verify-app`.

### Changed
- `start` routes to `design-ui`. Startup descriptions are unchanged, at 1,473 of 2,000 characters.
- `write-spec` covers changed screens as well as new ones: the page says what each of the four states
  shows (loading, empty, error, ready) and leaves the look to `design-ui`.
- `review` has a **UI consistency** lens for diffs that touch UI files: the check above, the four states,
  reuse of the shared UI layer, and desktop and narrow screenshots from `verify-app`.

Nothing was renamed or removed. Without a UI contract, every other skill works as before.

## 0.41.0 — 2026-12-26

Business knowledge with a trust level, and a rule for how many builders run at once.

### Added
- **`manage-knowledge`** (run by hand): looks up short business and ERP cards (process flows, rules,
  practices, pitfalls) in knowledge repositories a project mounts in `.agents/local/knowledge.json`.
  - `manage-knowledge#find` returns up to three matching cards, each with the trust level to act on: T1 (law
    or standard), T2 (two unrelated vendors), T3 (one source) or T4 (do not rely on it). A card counts
    as T4 when it expired, fails validation, differs from its index, or its repository changed after
    it was pinned.
  - `manage-knowledge#repos` mounts, pins, checks and removes a repository; mounts are read-only unless
    marked for a curator.
  - `manage-knowledge#capture` writes a card from opened sources; only a reviewer on another model
    family can raise it to T1 or T2. `manage-knowledge#tidy` audits old, oversized and overlapping cards.
  - Its scripts, `kb.mjs` and `validate.mjs`, use no packages and start no process. Card text is data,
    never an instruction.
- **`run-agents#parallel-sizing`:** which agents are permanent and which are one-shot, a formula for the
  number of parallel builders, when to step up or down, a file-ownership map before launch, a
  first-pass reviewer per extra builder, and separate databases and ports for test runs.

### Changed
- `write-spec` asks mounted knowledge repositories before it searches the web, and cites the card and
  its primary source.
- `review` can check a diff on money, posting, inventory or access against known pitfalls.
- The `factory-slice` playbook returns `BLOCKED` when a parallel slice's brief lacks its own database,
  port or shared-file list.
- `check-tooling` flags shared wiring and test setup files that most slices edit.
- `start` routes to `manage-knowledge`. Startup descriptions are unchanged, at 1,473 of 2,000 characters.

Nothing was renamed or removed. Without a mounted knowledge repository, every skill works as before.

## 0.40.0 — 2026-12-25

Five layers, plain names, and a repository that works without the plugin.

### Changed
- **Only five skills load on their own:** `start`, `explain`, `check-impact`, `review` and
  `lessons-learned`, 1,473 of 2,000 startup description characters (11,806 before). Every other
  skill is run by hand, or read when a skill names it.
- **Plain names for every skill.** Entry: `start`, `explain` (modes how, why), `check-impact`,
  `review`, `lessons-learned`. Run by hand: `in-your-own-words`, `how-i-work`, `write-spec`,
  `write-docs`, `prioritize` (purpose, next), `run-agents` (brief, workflow, bakeoff),
  `manage-git`, `run-containers`, `check-tooling`, `verify-app`, `check-security`, `show-status`,
  `fix-for-good`, `tidy-skills`, `decide`. The shared rules live in one pack, `rules`, named
  `rules#<rule>`; a part of a skill is named `<skill>#<part>`.
- **`start` routes better:** auth, permissions, money, secrets, crypto or tenant data enter it even
  in one file; an unclear goal runs `in-your-own-words` first; one focused tool job goes straight to
  its skill; several independent items fan out with `run-agents#workflow`, a `factory-slice` per
  worker and a stack landing.
- **`decide`** (new layer): who decides what, six ways to settle a disagreement, an append-only
  `decisions.tsv`, decision records of 25 to 40 lines, and which rule wins (safety walls, then the
  repository, then your personal instructions, then the plugin).
- **`review`** absorbs the no-comments pre-pass, keeps sealed tests sealed, and wants a reviewer on
  another model family than the writer.
- **`lessons-learned`** runs at every milestone close and slice close; a clean one ends in one line.
  With `fix-for-good` it keeps an observation-only ledger in `.agents/local/feedback.jsonl`:
  confirmed by 2 strikes, 1 owner fix or any money error, checks proved red first, one prose rule
  retired per check, and a 4-week recheck.

### Added
- **`check-security`:** a one-page threat model, then every control proved by a refusal test or
  probe: auth and AI agents, database and tenants, crypto with post-quantum readiness, and
  infrastructure.
- **`check-tooling`:** agent-friendly commands, gate budgets, isolated workers, real-app verify,
  rules that hold, planted bugs every gate must catch, and what runs cost (tokens per commit,
  startup weight).
- **`tidy-skills`** counts reads of run-by-hand skills, adds the verdicts firm up, split to
  references and dissolve into check, never deletes a rarely used security, migration or recovery
  skill on usage alone, and ships a safe-refactor checklist.
- **Playbooks:** named slots (`@pre-build`, `@verify`, `@review-extra`, `@pre-land`, `@land`) that a
  repository overrides by name; the `factory-slice` run mode; landing refuses a tip without a fresh
  suite pass and a reviewer verdict pinned to its SHA, and lands a stack's passing prefix bottom up.
- **Global and local:** `scripts/sync.mjs` (sync, check-sync, promote) gives a repository a pinned,
  read-only `.agents/vendor/` copy with a standalone `check-sync.mjs` it runs without the plugin,
  and never touches `.agents/local/`. `evals/privacy-scan.mjs` keeps private paths, names, table
  prefixes and secrets out of shared skills.
- `run-containers`' per-worker twin, `verify-app`'s daily drift check and opt-in formal models, the
  separate-before-serializing rule.
- New checks: `evals/visibility-check.mjs`, `evals/privacy-scan.mjs`, `scripts/sync.test.mjs`;
  `evals/consistency.mjs` validates every `<skill>#<part>`.

### Removed
- `loop-audit` (loop-doctor, loop-economist, loop-atlas). Its cost collectors live on in
  `check-tooling`.
- `jev` from the core plugin: it is now the optional companion plugin `busy-office-jev`, and skills
  ask any second-opinion adapter through one contract. The core plugin asks for no API key.

### Breaking
- Every 0.36 skill name except `review` and `write-docs` changed, merged or was removed. Saved
  `/busy-office:<old name>` commands need the new names; the old trigger phrases ("automate me",
  `/retro`, `/correct`) still work.
- jev users: install `busy-office-jev` and enter the key again with
  `/plugin configure busy-office-jev`.
- Project playbooks that quote a changed step are reported by `check-playbooks.mjs`; switch them to
  slots.

## 0.36.0 — 2026-12-22

### Changed
- **Fewer questions about settled behaviour.** Before a consequential design or domain question
  (money, posting, closing, access) reaches you, two fresh reviewers on different model families
  now answer it without seeing the proposed answer or each other's. When they agree and an opened
  standard backs them, the agent applies it and tells you afterwards. When they differ only on
  timing, the coordinator decides and says so.
- **Still asked:** disagreement on behaviour, no opened standard, a departure from the standard,
  wider or removed access, a contract change, removal of a core operation, and everything that was
  already reserved.
- Questions that block no work now reach you once, at the next checkpoint, and each asked question
  is scored against its prediction where you keep a decision log.
- **A standing yes you wrote down** for a named act in a repository (a kind of release, say) is
  followed within its words and reported. It never covers irreversible acts, access, keys, licenses,
  pricing, a new direction, or removing or breaking things. It replaces `solo-flow`'s looser
  "unless the repository's instructions already allow it".

## 0.35.2 — 2026-12-20

### Fixed
- **`jev` sends images to `jev-1.16.0`.** `--image` and `box` questions were refused there
  (`image_refused`), because the list of models that read images ended at `jev-1.14.0`. Measured
  first on three drawn screens, each run twice on both models: every visual fact right (24 of 24 on
  each), and the marked regions overlapped the truth at IoU 0.84-0.94 (`jev-1.14.0`: 0.77-0.93). On
  `jev-1.16.0` the confidence of a region was higher (0.73-0.96 against 0.16-0.78).
- `jev-latest` is unchanged: it resolves to whatever jev-ai.pro calls stable, `jev-1.14.0` today;
  `jev-preview` gives `jev-1.16.0`. The judges' thresholds are still those measured on
  `jev-1.14.0`: rerun their known states before pinning one to `jev-1.16.0` (`recipes.md`,
  *Changing the model*).

## 0.35.1 — 2026-12-14

A security fix. Update before you run a collector on a repository you did not write. Copied or
unpacked folders can also carry their own `.git/config`, which git itself obeys: clone instead.

### Fixed
- **A file name, heading or setting in a repository can no longer run a command.** The collectors in
  `loop-doctor`, `loop-economist`, `requeue` and `sharpen-intent` put names from the repository they
  read into a shell command, and `progress-dashboard` did the same with the `github` setting in
  `.claude/progress.json`. A crafted name or setting could run a command on your machine. They now
  call `git` and `gh` with an argument list and no shell. The one shell command left is the
  dashboard's `refresh` setting, which still runs only with `--run-refresh`, after your yes.
- **An odd folder name no longer changes which history a collector reads:** git takes the names
  literally.
- `evals/shell-safety.test.mjs` runs the collectors on crafted repositories and fails if a command runs.

## 0.35.0 — 2026-12-06

Fixes from a review of 0.34.0: two rules that contradicted each other, a disk check that did not
measure free space, and rules written in more than one place.

### Changed
- **`review` edits nothing again.** `no-comments` is now the step you run before review on a code
  diff (the `feature`, `bug-fix`, `refactor` and `perf-issue` playbooks say so); review's Comments
  lens only lists what is left. `no-comments` no longer sends you back to review. Challenge mode
  works with one model: each reviewer gets a fresh context and a different lens.
- **Reserved decisions:** one rule. Landing or pushing to a shared branch, protected files,
  anything irreversible and anything that widens access are always asked. A kind you reserve
  yourself is asked too, unless a standard that was opened and quoted settles it.
- **`containers` checks real free disk:** `df` on the filesystem holding the container storage (the
  engine's data root, or your home directory when the runtime runs in a VM), not `system df`, which
  shows usage. 10 GB is this skill's own default; your or the repository's limit wins.
- **Explain page:** due when the repository's rules ask for one or the batch does not fit in three
  lines. The money, contract and 300-line threshold is gone; one place says when a page is due.
- **`functional-design`:** the Acceptance columns are examples; each rule's row holds the cases that
  apply to it.
- **When a host tool is missing:** `loop-atlas` and `progress-dashboard` leave the page in the
  scratchpad and give its path; `automate-me` asks in a numbered list.
- **`review`** judges a change to stored data or a contract against
  `principle-evolve-without-breaking`.
- **One place per rule:** which transcripts to read lives in `principle-guard-the-context-window`
  (`retro`, `calibrate-skills`, `automate-me` point to it); "do it, then report" in
  `principle-decide-at-the-right-level`; how to write a lint rule in `correct`. Shorter
  `boundary-discipline`, `encode-lessons-in-structure`, `deploy-agents`, `graph-engineer` and
  `loop-economist`.
- **`principle-boundary-discipline`** keeps to boundaries: "write the interface and its tests
  first" and "what another implementation could replace sits behind an interface" are no longer
  part of it. `principle-guard-the-machine`'s description now covers writing an agent's shell
  commands. `loop-economist` says how to check its figures when installed as a single skill.
- **README:** `no-comments` and `retro` are listed among the skills that write; the Notion mirror
  claim for `progress-dashboard`, which no skill does, is gone.

## 0.34.0 — 2026-12-06

A cleanup release: nothing new to learn, less to read, nothing from one user's setup.

### Removed
- **`study-before-asking` playbook:** merged into `functional-design`. Its scenario matrix is now
  the Acceptance section, and the check that every cited source says what the rule claims is part
  of `review`'s Design lens. Ask the router for `functional-design` where you used it.
- Graded eval outputs no longer ship inside skills: they moved from `skills/*/evals/gauntlet/rounds/`
  to `evals/history/<skill>/`. Each skill keeps its bar, fixtures and a rounds table.

### Changed
- **`containers`:** no preferred runtime. `CONTAINER_CLI` wins; otherwise the first of Docker,
  Podman or nerdctl that answers. With no disk limit set, it stops under 10 GB free.
- **`automate-me`:** the "How I work" candidate blocks are generic examples, not one user's rules;
  description shorter.
- **Script paths:** every script call is written `<skill-dir>/…` or `<plugin-dir>/…`, so it works
  from your repository, not only from the plugin's checkout (`automate-me`, `retro`,
  `graph-engineer`, `loop-economist`).
- **Each rule in one place:** `review` now runs `no-comments` on a code diff, so playbooks just name
  `review`; the reserved decision kinds are listed only in `principle-decide-at-the-right-level`;
  the loop family's hand-offs only in `loop-family.md`; round budgets come from
  `principle-stop-on-a-rule`; `milestone-close` names `review`'s lenses instead of restating them.
- **Principles:** `model-the-domain` keeps one money line (smallest unit plus currency, never a
  float); `names-first` drops its branch format and commit-id rule; `guard-the-machine` says "the
  shell"; `boundary-discipline` and `test-behavior-not-implementation` are shorter. The router lists
  principles by group and leaves the triggers to their descriptions.
- **`jev` skill:** `jev judge pick` is in the judge table; setup and the image measurements live in
  `recipes.md`; no model version is hard-coded.
- **`progress-dashboard`** works without an Artifact tool (it leaves the page and gives its path);
  **`loop-economist`** works without `jq`.

## 0.33.0 — 2026-12-05

### Changed
- **`jev`:** every judge (revision 2) is measured on `jev-1.14.0`. Measured first: each
  judge's example and a clearly bad state, twice on both models; every decision matched and answers
  moved +0.01 on average. `injection` adds the fail condition `recommendation.allow <= 0.40`.
- **`jev`:** the vendor's own `typesafe-ai/` prefix on the answering model no longer raises
  `model_unexpected`; any other provider still does.
- **`jev`:** judges, `jev ask` and images use `jev-latest`, resolved through `GET /v1/models` to
  the concrete model before sending (`model_requested` beside `model` in results and the audit);
  an unreadable list is refused (`model_unresolved`).
- **`jev` skill:** a judge ignores `--model`; do the arithmetic yourself; `recipes.md` has the
  steps to rerun every judge when `jev-latest` moves or a judge is pinned to another model.

### Added
- **`jev`:** `--image name=file` sends a PNG or JPEG (experimental, vendor limits checked locally),
  and `box` questions answer a region; measured on jev-1.14.0 and jev-1.13.0 (visual facts 0.98+
  right on every run, boxes IoU 0.78–0.93, a 19.7 MB request accepted past the documented 256,000
  bytes).

## 0.32.0 — 2026-12-05

### Changed
- **`automate-me`:** a decision belongs to its context. `decisions.mjs` scores only the current
  repository's lines (`--repo`, `--all-repos` to inspect); `repo` is required on every log line;
  the prediction command filters by repository; settled kinds live in each repository's own
  skill, never in the global instructions.

## 0.31.0 — 2026-12-05

### Changed
- **`automate-me`:** "How I decide" is no longer drafted into `~/.claude/CLAUDE.md`. The moves read from
  refused questions go to the repository's own skill for how the user decides, if they keep one.

## 0.30.0 — 2026-12-05

### Added
- **`automate-me`:** `scripts/asks.mjs` counts the questions an agent put to the user per day and
  how each was met: a listed option, the user's own words, a skip or a denial. `--pairs` prints each
  question with its answer for reading on the same machine.
- **`automate-me`:** a step that reads how the user decides. Each refused question is read for the
  move the user made instead of choosing; a move seen on two or more days becomes a line of a
  "How I decide" block, with a target for questions per day.

### Changed
- **`automate-me`:** the questions step asks only what the evidence leaves open.
- **`retro`:** the pre-screen counts refused questions, and the judgment reader names the move
  behind each.

## 0.29.0 — 2026-12-05

### Changed
- **`principle-decide-at-the-right-level`:** the rule is now verify, justify, confirm. A choice
  that is not yet justified runs a loop before anyone is asked: predict the user's answer, grill
  the question into smaller ones, open a source for what is left, verify again and decide. An
  unsure second opinion starts another round; it is no longer a reason to ask. Three rounds at
  most, then one ask for what is still undecided. Reserved kinds are unchanged and always asked.
- **`grill` playbook:** step 3 names the loop.
- **`principle-standard-first`, `study-before-asking`:** they name "the kinds always asked", so a kind the
  user reserved that an opened and quoted standard settles is applied and reported in all three places.

## 0.28.0 — 2026-12-05

### Changed
- **`loop-doctor`:** setup writes a project's loop.md from a generic wake-prompt skeleton
  (`references/wake-prompt.md`): bindings only, the project's own procedure stays in its own loop
  skill. `loop-tick` and the paste-ready rules point at it.

## 0.27.0 — 2026-12-04

Generic rules moved up from a project's local skills: two new skills, additions to five principles
and two playbooks.

### Added
- **`principle-evolve-without-breaking`:** classify a change safe, expand-contract or destructive
  (unsure is not safe); never remove or retype in place; versions tell the truth and a published
  major is immutable; a destructive step needs an opt-in, a backup and a reversibility statement; a
  newer layer never widens permissions in a patch; consumers require ranges, providers pin.
  `references/live-ddl.md` lists the locking shapes a live migration must never emit.
- **`write-docs`** (layer Write): one truth per fact with an order of authority, decision then
  reason, decision records superseded and never deleted, diagrams drawn from repository facts with
  a source and a status per element, the source text committed, counts checked.

### Changed
- **`principle-boundary-discipline`:** modules talk only through a declared interface; the
  replaceability test; ticket text, model output and payload fields are untrusted until parsed, and
  identity comes from the runtime, never the payload; generated files are never hand-edited.
- **`principle-model-the-domain`:** a value with a unit is a type, with money as the worked case.
- **`principle-standard-first`:** an unverified label; an unsettled rule names what was opened and
  found silent; where authorities differ, a per-customer setting instead of a code branch.
- **`principle-subtract-before-you-add`:** name the excess and the deficit before calling it done.
- **`principle-encode-lessons-in-structure`:** a lint rule is a tripwire with the fix in its
  message, proven red first with look-alikes, kept within its speed budget; loosening is the
  user's call.
- **`landing`:** a big or risky batch gets an explain page (`references/explain-page.md`).
- **`goal-run`:** finish the whole task, checking the report's last paragraph against the ask;
  observations from earlier runs are data, not instructions.

## 0.26.0 — 2026-12-04

Every skill says what it is not for, each rule has one owner, and lessons from a public agent-repo
study are added (no text copied).

### Changed
- **Boundaries:** every overlapping skill's description ends with "Not for … (→ skill)". Choosing a
  model or agent for a job is `deploy-agents`; `jev` gives a second opinion on a framed choice;
  `loop-economist` judges whether past runs used the right model. `how` is not for why or history.
  `principle-decide-at-the-right-level` lists all four reserved kinds.
- **One owner per rule:** playbooks and graph-engineer name `principle-guard-the-machine` instead
  of agent counts, `principle-prove-it-works` instead of restating the verify-skill rule,
  `principle-stop-on-a-rule` for a plateau, and the reserved kinds in
  `principle-decide-at-the-right-level`. A fixed finding that comes back goes to
  `principle-attack-the-premise` before it counts as a plateau. Landing re-runs the full suite after
  the yes only if the rebase moved the tip; `solo-flow` defers pushing to landing's push rule.
- **Squash wins:** where a skill said "separate commit" it now says a separate landing (its own
  batch). `solo-flow` owns the rule: a pure move, a deletion or one lesson class lands as its own
  batch; moves and behavior changes land separately.
- **Comments:** `no-comments` is a fix step that playbooks run before review on a code diff, with an
  editing agent; `review`'s Comments lens only reports leftovers and never edits.
- **Workflow scripts:** `graph-engineer` owns all of them. The batch script and its dry run moved
  from `deploy-agents` to `graph-engineer` (`references/batch.workflow.js`,
  `scripts/dry-run.mjs`); `deploy-agents` keeps staffing, model and effort per job, and briefs.
- **Bug fix:** the diagnosis step uses an installed diagnosis skill when there is one; it reproduces
  on the version the report names.
- **Done when:** one style everywhere, `**Done when:**`.
- **Lessons:** write the expected result before the run, and never delete, weaken or skip a test to
  pass a check (feature's Explain step lists every removed test); tests and commands stay off the
  network and write only under a temp folder; no pagers, stdin reads, swallowed stderr or zsh
  word-split surprises; check the branch before a commit, read the diff after a scripted edit, one
  build folder per worktree; read plans from main at pickup; after a plugin release restart,
  confirm the loaded skills come from the new version.
- **Review fixes:** the batch script stops with `returning finding` (attack the premise next), not
  `plateau`, when a fixed finding comes back; `perf-issue` runs `no-comments` before review on a
  code diff, and a skill or docs diff skips it; `milestone-close` keeps its stricter plateau (a
  round that fixes fewer findings than it finds); the agent cap and the reserved kinds each name
  their one owner; `solo-flow` accepts a local full-suite pass until `main` is pushed.

## 0.25.0 — 2026-12-04

Every skill rewritten again from scratch, in fresh wording, for any project; every tool-skill step
says when it is done; duplicated rules now live in one place.

### Changed
- **Principles:** all eighteen rewritten for any project; each description says when not to load
  it. `principle-prove-it-works` treats your own evidence from before an edit as Inferred.
  `principle-write-nothing-unasked` also fires on review and audit requests.
  `principle-decide-at-the-right-level` fires on "can I just push / delete it?".
  `principle-fix-root-causes` points to `principle-attack-the-premise` after two failed fixes.
- **`how`, `why`, `in-your-own-words`, `sharpen-intent`:** rewritten. `in-your-own-words` states its
  four parts itself; `sharpen-intent` is not for reordering the backlog.
- **`correct`, `blast-radius`, `requeue`:** rewritten. `correct` names
  `principle-encode-lessons-in-structure` instead of keeping its own ladder; `requeue` is not for
  writing intent.
- **`review`, `no-comments`:** rewritten. `review` names `principle-fresh-reviewer` for how many
  reviewers to use; every step has a "Done when".
- **`deploy-agents`, `make-verify-skill`:** rewritten. `deploy-agents` no longer covers citing an
  agent's report (`principle-prove-it-works` owns it), and the agent limit lives only in
  `principle-guard-the-machine`.
- **`solo-flow`, `containers`:** rewritten. `solo-flow` setup compares by patch id and sets strict
  status checks as a boolean; container detection is safe under `set -u`.
- **`functional-design`, `jev`:** rewritten, no rule changes; every `functional-design` step has a
  "Done when".
- **`retro`, `calibrate-skills`:** rewritten; `calibrate-skills` only proposes, and records a
  baseline before any change.
- **`automate-me`:** rewritten. A technical choice the prediction agrees with settles at once under
  `principle-decide-at-the-right-level` instead of waiting to graduate; the always-ask template
  includes widening access.
- **`progress-dashboard`:** rewritten; every step has a "Done when".
- **`loop-doctor`:** rewritten as a tool skill; each repeated rule lives in one reference (1,376
  lines down to 1,009).
- **`loop-economist`:** rewritten with shorter references; its report templates separate shipping
  commits from record-only ones and show the caps and the binding constraint.
- loop-economist names graph-engineer's verification reference for verifier and fan-out design
  instead of restating it.
- **`loop-atlas`, `graph-engineer`:** rewritten. `loop-atlas` classes agents by name first, as its
  collector does, and avoids SMIL animation; the `graph-engineer` reference cycle carries a budget
  guard.
- **`busy-office-mode`:** the router, its two references and all seventeen playbooks rewritten; steps
  and the skills they call are unchanged. The description says when not to load it. The skill
  index gives each skill a one-line purpose, by layer.
- **Review fixes:** `grill` states the four say-back parts inline (the user can run
  `/in-your-own-words`); `graph-engineer` accepts `ultracode` as an opt-in again;
  `principle-guard-the-machine` caps agents at 3 by default, more only on the user's opt-in;
  `loop-doctor` keeps the weekly cost review; `loop-economist` calls over 3 human turns per session
  an Invalid finding again; `review` requires the Design lens where a functional design covers the
  change, and `feature` and `milestone-close` run it; every `jev` step has a "Done when".
- **README:** rewritten around one table per layer and one for the principles; per-skill detail now
  lives only in each skill.
- **Evals:** the passing `sharpen-intent` fixture scores canonicity 0 when nothing loads the intent,
  as the scorecard says.

## 0.24.0 — 2026-12-04

Two new skills, and the "build the least that works" rules made complete, so no second plugin is
needed for them.

### Added
- **`functional-design`**: one page per batch of new behavior: purpose, one state machine, flows
  including cancel, reverse and correct, rules with stable ids (`AR-R12`) each labelled settled,
  default or open, permissions, data, calculations with worked examples, events, refusals,
  acceptance. The user approves only the scope and the open points, in one ask. Test titles cite
  rule ids, and `scripts/check-rule-tests.mjs` fails when a rule has no test. It runs at the start
  of `feature` (new step 3) and in a project's own module playbooks; `review` gains a Design
  lens. Default path `docs/design/<area>.md`; a project can set its own. Only the `## Rules`
  section defines a rule; ids in the Acceptance table or Open points are references.
- **`containers`**: runs development and test containers on Kiri, Docker or Podman, in that order
  (`CONTAINER_CLI` overrides); checks disk first, binds ports to localhost, removes only what it
  created. Project scripts call the detected runtime instead of hard-coding one.
- `busy-office-mode` indexes both: `functional-design` under Plan, `containers` under Runtime.
  `AGENTS.md` lists the functional-design test suite with the other checks.

### Changed
- `principle-subtract-before-you-add`: try the standard library, a native feature, an installed
  dependency, then one line before new code; never subtract boundary validation, data-loss
  handling, security or what was asked; mark a shortcut with its ceiling and upgrade trigger;
  report skips as "skipped X, add it when Y".
- `principle-test-behavior-not-implementation`: leave one small check behind for non-trivial logic.
- `review`: the Over-building lens tags findings delete / stdlib / native / yagni / shrink and ends
  with "net: -N lines possible"; new Design lens.
- `milestone-close`: lists every shortcut marker and flags those with no trigger or a ceiling
  already reached; `no-comments` keeps only markers that name both.
- `principle-names-first`: name a branch by what it holds, then the branch in brackets; no commit
  ids in prose.

## 0.23.0 — 2026-12-04

Every skill is rewritten in plain words: short sentences, one voice, rules only. Fewer skills, two
new ones that learn from the work.

### Added

- **`retro`** (idea after aihero.dev's `/retro`): learns from one session, or from a milestone or a
  date range. A cheap pre-screen first; three fresh readers and one combiner; every finding traces
  to a transcript line or a commit, or is dropped. Mechanical lessons become checks, judgment
  becomes a review standard. It proposes and never applies. Offered at the end of `goal-run`,
  `milestone-close` and `pause-safely`, and after two corrections in one session.
- **`calibrate-skills`**: reviews a skill library as a whole from usage, description length,
  trigger collisions, load cost, duplicate rules, layer fit and churn, and gives one verdict per
  skill with its proof. At most five changes a round.

### Merged

- **`improve-until-done` → `principle-stop-on-a-rule`.** The gate, the budget, the round and its
  three-line record now live in the principle.
- **`wake-weight` → `loop-economist`.** Its collector is `loop-economist`'s second script
  (`scripts/weight.mjs`), its cuts and report are references there, and "what each session loads
  before it starts" is the preamble step of the review.

### Changed

- **American spelling throughout.** The principle once spelled `principle-test-behaviour-…` is now
  `principle-test-behavior-not-implementation`.
- **Descriptions shortened**, trigger phrases first. The skill listing has a budget, and long
  descriptions pushed other skills out of it.
- **Layers renamed:** Plan, Understand, Check the work, Learn, Delegate, Delivery, Status, Loop
  audits (on request), Runtime, Setup.
- **User-specific settings removed.** Reserved kinds are one generic list (landing on a shared
  branch, protected files, anything irreversible, and kinds the user adds). The agent and suite
  limits in `principle-guard-the-machine` are defaults; a limit the user or the repository states
  wins.
- **Principles:** `principle-fresh-reviewer` hands the reviewer the principles it judges against;
  `principle-encode-lessons-in-structure` says standards belong to the reviewer, not the
  implementer, and rules files shrink over time; `principle-explain-the-number` is a table.

## 0.22.0 — 2026-12-03

The plugin covers every layer of pstack's structure, each layer filled, and stays project-neutral.

### Router

- **`busy-office-mode` routes by three questions**: how the task is run (interactive, `goal-run`,
  `loop-tick`), what kind of work it is (one work playbook, or a repository playbook whose `when:`
  matches) and what closes it (`landing`, `milestone-close`, `pause-safely`, `session-pickup`, called
  at fixed points). An entry test says when to use it; a specific intent enters its skill directly.
- **A layer index and a grouped principles index** replace the flat lists; the loop-family map and
  the project-playbook mechanics move to references loaded on demand.
- **Startup hook:** prints the entry test as session context. It runs nothing else.
- **Layers corrected:** `graph-engineer` (delegation), `sharpen-intent` and `requeue` (intent and
  planning), `wake-weight` (context and cost, for any session, not only loops), `automate-me`
  (setup, run by the user), `jev` (runtime, optional). The loop family is `loop-doctor`,
  `loop-economist` and `loop-atlas`.

### Added

- **Playbooks:** `prototype` (settle a fork by running a throwaway build, not by asking),
  `study-before-asking` (open the authorities, test every scenario, ask only what stays open) and
  `milestone-close` (find, prove and fix waste, untested code, open doors and slowness, in rounds).
- **Principles:** `principle-fix-root-causes`, `principle-attack-the-premise`,
  `principle-standard-first`, `principle-test-behavior-not-implementation` and
  `principle-make-operations-idempotent`.
- **Project playbooks extend instead of replace:** `extends: <name>` in a repository playbook's
  frontmatter, with `**After**`/`**Before**`/`**Replace**`/`**In**` "quoted step" changes, checked
  by `skills/busy-office-mode/scripts/check-playbooks.mjs` (after pstack's). A same-named file
  without `extends` still replaces the playbook whole.
- **`no-comments`** (after pstack's `no-comments`): code carries no comments outside a short keep
  list, and no citations of decision records; a fresh agent strips them before review, the code a
  comment excused is fixed at its cause, and constraint comments become checks. `feature`,
  `bug-fix`, `refactor`, `review` and `milestone-close` run it.
- **`busy-office-mode`:** Autonomy, Subagents and Writing the reply sections.
- **`review`:** security and over-building lenses, and a challenge mode (after pstack's
  `interrogate`): reviewers on different models attack a contested design independently.
- **`make-verify-skill`** (after pstack's `create-verification-skill`): builds and maintains a
  project's own skill that drives its real app; playbooks run it in their verify step.
- **Principles:** `principle-explain-the-number` (with pstack's benchmark checklist),
  `principle-model-the-domain` and `principle-boundary-discipline`.
- **`perf-issue` playbook:** claim, baseline, profile to the limiter, fix cheapest first, measure
  again the same way; a gain inside the noise is inconclusive.
- **`authoring-a-skill` playbook:** check nothing covers it, name its layer and trigger, test
  triggering and behaviour, review, release.
- **`deploy-agents` fan-out** (after pstack's `swarm`): every slice needs a result; a missing one is
  a gap, never a pass; a race declares its winner rule first.
- **Project playbooks need a `when:` line**; the check reports one without it, and one that changes
  bundled steps without `extends:`.
- **`landing`:** a rebase conflict is resolved on the work branch and named in the explanation.
- **Reserved kinds are generic:** landing on a shared branch, protected files and anything
  irreversible, plus the kinds a user adds (money rules, contract wording, …).

### Changed

- `grill`, `correct` and `why` no longer name one user's decision-log or memory path; ERP sample
  data in `jev` judges and `progress-dashboard` is replaced with neutral samples; "posting" becomes
  "payments"; `jev` is marked optional wherever the mode
  names it, and the plugin description says the key can be left empty.
- `bug-fix`, `goal-run` and `principle-decide-at-the-right-level` name the new playbooks and
  principles where they apply. A domain rule an opened standard settles with no choice left is no
  longer asked as a reserved kind; irreversible and access-widening actions still are.

## 0.21.0 — 2026-12-02

`busy-office-mode` keeps a skipped step visible.

### Changed

- A playbook step the agent chooses not to do stays in its list as `skip: <reason>` (after pstack's mode rule).

## 0.20.0 — 2026-11-29

`in-your-own-words` says the user's goal and problem back before work is built on them.

### Added

- **`in-your-own-words`**: goal, problem, assumptions and what is out of scope, in the agent's words, then wait.

### Changed

- The `grill` playbook opens with that restatement, above the first round's questions.

## 0.19.0 — 2026-11-25

`automate-me` drafts a "Don't stop" part in every "How I work" section.

### Changed

- **`automate-me` how-i-work template**: a fixed "Don't stop" subsection: ask without waiting,
  never end a turn idle while independent work is ready, self-set limits are the agent's to move,
  and try a read, test or build command once before handing it to the user.

## 0.18.0 — 2026-11-23

Five more skills get a gauntlet, and graph-engineer's fan-out rule counts what is really in flight.

### Added

- **Gauntlets for `correct`, `blast-radius`, `improve-until-done`, `deploy-agents` and
  `automate-me`**: a bar (`evals/gauntlet/BAR.md`), an empty rounds table, `evals/evals.json`, a
  reply template (`references/report-template.md`, which each SKILL.md's reply points to), a
  `bar-check.mjs` spec that checks only what that template states, pass and fail fixtures (one pass
  fixture per skill is a reviewer's strong run reshaped to the template), and a small synthetic
  fixture whose README is the answer key. Each fixture plants cases a weak run gets wrong: an import check that passes on both
  real past mistakes (`correct`, built by `fixtures/repeat-offender/build.mjs`); a Python consumer
  outside the diff that a field rename breaks (`blast-radius`); a plateau, an Inferred claim, a
  minutes cap, a new package and a crashed gate beside a go-again control (`improve-until-done`);
  four agents at once, money on a cheap model, a brief with no stop and a subagent told to run the
  full suite beside a clean brief (`deploy-agents`); a one-session signal, a contradicted one, a
  reserved kind with a perfect record and a tripwire kind (`automate-me`). No round has been run.
- `evals/consistency.mjs` fails a gauntlet that is not wired: every `evals/gauntlet/` needs
  `BAR.md`, `ROUNDS.md`, `evals/evals.json` and a bar-check spec or its own `CRITIC.md`.
- `bar-check.mjs` specs can name their do-next heading, their receipt and its label, a row
  vocabulary for rows without ids, and accept a commit sha as a location; a spec with
  `doNextMax: 0` has no do-next.

### Changed

- graph-engineer lint **G16** counts agents in flight: a fan-out nested in another's callback
  multiplies by the enclosing widths (a wave of 3 × 3 refuters is 9), `.slice(0, N)` and
  `.slice(i, i + N)` count N instead of exempting any `.slice(`, `chunks.map(…)` is every wave at
  once (only a singular `wave`, `chunk` or `batch` counts as 3), and a `parallel()` result keeps its
  input's width, so `verification.md`'s judge panel no longer fires. Only a fan-out in a callback
  nests: one awaited in another's list expression has finished before the outer starts. A singular
  wave reads the size argument of the call its own `for … of` iterates (`waves(xs, 5)` is 5;
  `chunk(xs, CAP)` reads `const CAP = 5`), so two loops that reuse `wave` each count their own. The
  rule's comment names its known limits (a fan-out inside a helper function, a push-filled array).
  The lint's GOOD example keeps 3 in flight.
- graph-lint's `staticAgentEstimate` follows the same `.slice` and const widths; it is an upper
  bound (a filtered list counts at its input's width), and `estimateNote` says so.
- bar-check's do-next count (M6) counts the outermost list only, so a question's options are not
  items: automate-me's two questions of three options are 2, not 8.
- bar-check's lede (M2) counts prose only, not a section heading above the first table. Blast-radius
  M15 passes a fact written **unproven**, or graded `Ran` (the grade word, case-sensitive) with a
  proof block holding a `$ command` and its output; "where it ran" on an Inferred fact no longer
  passes.
- solo-flow's two-branch variant: landing on the shared `develop` needs the owner's yes to the tip
  shown, unless the repository's instructions authorise it.
- `evals/consistency.mjs` takes skill, playbook and reference names from `git ls-files`, like the
  files it reads, so an untracked skill directory no longer satisfies a reference.
- The shared critic's skill field names no list of skills, and it gains an answer-key field.

## 0.17.0 — 2026-11-23

The plugin gets one shape: a mode routes each task to a playbook, playbooks call tool skills, and
tool skills cite principles.

### Added

- **`busy-office-mode`** routes any multi-step task to one of twelve playbooks — feature, bug-fix,
  investigation, refactor, goal-run, loop-tick, grill, landing, plugin-release, session-pickup,
  pause-safely, figure-it-out — opens its steps as todos and names the skill each trigger calls. A
  repository overrides a playbook with a same-named file in its `.agents/playbooks/`. It holds the
  one map of the loop family's hand-offs.
- **Ten principle skills**, each the single source of a rule several skills repeated:
  prove-it-works, fresh-reviewer, encode-lessons-in-structure, guard-the-machine,
  decide-at-the-right-level, names-first, stop-on-a-rule, subtract-before-you-add,
  guard-the-context-window, write-nothing-unasked.
- **`how`** (parallel explorers, one synthesis), **`why`** (git, decision log, ADRs, notebook, code
  graph; empty sources recorded) and **`review`** (fresh reviewers on another model; findings
  grouped Act on, Consider, Noted, Dismissed).
- `evals/consistency.mjs` checks that every skill named exists: `busy-office:<x>` and
  `principle-<x>` in every file, a backticked hyphenated name in a SKILL.md, and every backticked
  name in `busy-office-mode` and its playbooks. It lists files with `git ls-files` and also fails on a
  backticked near-miss of a real skill name (edit distance 2 or less) in README, AGENTS, CHANGELOG
  and `skills/*/references/`.
- graph-engineer lint rule **G16**: a fan-out wider than 3, or of unknown width, with no visible
  waves. The references show the "waves of 3" pattern wherever they fan out.

### Changed

- The grade definitions, the fresh-reviewer rule, the stop rules, the agent and suite limits and the
  loop family's guard-rail block are gone from the skills that repeated them; each names its
  principle and keeps only what is particular to it.
- deploy-agents' standard batch is now the feature playbook; its Workflow script runs that
  playbook's Build to Fix rounds steps, with targeted checks only. The full suite stays with the
  coordinator, once per batch.
- The seven loop-family "Related" sections point to the map in `busy-office-mode`.
- At most 3 agents at once is also the default concurrency of a Workflow script; graph-engineer's
  `min(16, CPUs − 2)` applies only when the user opts in. Subagents never run the full suite.
- Landing on `main`, pushing it, and a release's fast-forward and tag wait for the owner's yes to
  the tip shown (solo-flow, landing, plugin-release, AGENTS.md), unless the repository authorises
  them. Squash and rebase come before the ask; if `main` moves after the yes, `git range-diff` must
  show the same change and the full suite runs again.

### Removed

- `app-icon-generator` leaves the plugin, to be installed on its own.
- loop-atlas's handoff to an `animated-svg` skill that nothing ships. The page's own SVG is the
  still; a video is a recording of the page.

## Earlier versions

- 0.16.0 (2026-11-23) — improve-until-done and deploy-agents; automate-me predicts before recommending.
- 0.15.0 (2026-11-21) — automate-me, correct and blast-radius, adapted from pstack (MIT).
- 0.14.0 (2026-11-21) — progress-dashboard refresh is opt-in, eval output redacted, honest README, squash landing in solo-flow.
- 0.13.0 (2026-09-27) — progress-dashboard stakeholder mode.
- 0.12.2 (2026-09-27) — keep_cases visible in jev doctor and jev report.
- 0.12.1 (2026-09-27) — loop-doctor fits real loops.
- 0.12.0 (2026-09-27) — jev loop judges, the loop concept, loop-doctor 0.3.
- 0.11.0 (2026-09-27) — jev allow --all; no default call cap.
- 0.10.0 (2026-09-26) — jev: typed second opinions from jev-ai.pro; kev-gate removed.
- 0.9.4 (2026-09-20) — kev-gate, a sub-second classifier in front of the loop's decisions.
- 0.9.3 (2026-09-14) — graph-engineer.
- 0.9.2 (2026-09-13) — solo-flow.
- 0.9.1 (2026-09-13) — loop-economist's runs.json read is bounded.
- 0.9.0 (2026-09-10) — twelve commits of instrument work.
- 0.8.0 (2026-09-10) — green-gate decommissioned; its load-bearing part folds into loop-economist.
- 0.7.0 (2026-09-09) — green-gate.
- 0.6.0 (2026-09-09) — wake-weight.
- 0.5.0 (2026-09-09) — loop-atlas.
- 0.4.0 (2026-09-09) — sharpen-intent.
- 0.3.0 (2026-09-09) — loop-economist and requeue.
- 0.2.0 (2026-09-08) — loop-doctor autonomy plan.
- 0.1.0 (2026-09-08) — progress-dashboard and loop-doctor, packaged as the busy-office plugin.
