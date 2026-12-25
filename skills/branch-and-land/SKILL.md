---
name: branch-and-land
description: "Use when setting up or auditing git branches, worktrees and releases for a repository where one agent or loop is the only writer: choosing GitFlow, GitHub Flow or trunk-based, writing git rules into AGENTS.md, or after branch drift or a missed back-merge. Not for teams reviewing each other's pull requests."
disable-model-invocation: true
---

# Branch and land

Extra branches keep several people from colliding. One writer collides with no one, so each extra
branch is just more state to sync. Use trunk-based development: one shared branch (`main`), short
local work branches, CI plus one fresh review as the checks, releases as tags on `main`.

## 1. Decide how many shared branches

Ask what, outside the agent, reads unreleased work before a tag exists: another agent, another
repository, a staging deploy.

- Nothing (the usual answer): `main` alone, and every commit on it passed the full suite.
- Something you can name: use [`references/two-branch-variant.md`](references/two-branch-variant.md).

"It feels safer" and "we may need it later" are not names.

**Done when:** the consumer is named, or there is none.

## 2. Know the branches and who may move them

| Branch | Lives | Holds | Reaches `main` by |
|---|---|---|---|
| `main` | remote, default | the only shared state | — |
| `feat/*`, `fix/*`, `chore/*` | local, own worktree | one unit of work | a local landing; never pushed |
| `release/x.y.z` | local, minutes | the version bump and notes, only if they need several commits or the user wants to read the notes first | fast-forward, then deleted |

- **Do freely:** local branches and commits, checks, deleting landed local branches.
- **Ask first, showing the exact tip,** for the reserved kinds of
  `decision#decide-at-the-right-level`, unless that skill's standing yes covers the act.
- **Never:** force-push or delete `main`; put a commit on `main` that the full suite has not run on.

**Done when:** every branch in the repository fits a row above or is marked for removal.

## 3. Work in worktrees

- The primary checkout never leaves `main`. Merges and pushes run there (`git -C <primary>`), since
  a branch can be checked out in one worktree only.
- Each unit of work gets a worktree beside the repository, never inside it, so scanners never see a
  second copy: `git worktree add ../<repo>.wt/<slug> -b feat/<slug> main`.
- Each session starts with `git worktree list`. An entry that is not the current item is an orphan:
  resume it if worth keeping, else remove it. Read a dirty one first; never `--force`.
  `git worktree prune` drops entries whose folder is gone.
- Items that touch different files may be built in parallel worktrees; they still land one at a time.
- A new worktree lacks dependencies and gitignored files. Reinstall from a shared cache, keep the
  agent's state in the primary, use absolute paths. With submodules, one worktree at a time.
- Each worktree gets its own build and cache folder; two worktrees never share one.
- Check `git branch --show-current` before every commit, and read `git diff` after any scripted
  edit.

**Done when:** `git worktree list` shows the primary on `main` and one worktree per item in flight.

## 4. Land a change

The steps and the yes are the `landing` playbook's (`busy-office-mode`); these are its git commands.
Before landing, the full suite has run once on the tip and one fresh review has read the whole diff
(`principles-verify#fresh-reviewer`).

- Start: in the primary, `git fetch && git merge --ff-only origin/main`, then
  `git worktree add ../<repo>.wt/<slug> -b feat/<slug> main`.
- Squash: `git reset --soft $(git merge-base HEAD origin/main) && git commit`. The commit message is
  the record: what it closes, net lines changed, decisions.
- Land, in the primary: `git merge --ff-only <branch>`, then
  `git worktree remove ../<repo>.wt/<slug>` and `git branch -d <branch>`.

- A stack (the `landing` playbook's contiguous prefix), bottom branch first: in its worktree,
  `git rebase main`; run the full suite on that tip and record `git rev-parse HEAD` beside the
  pass and the reviewer's verdict; in the primary, `git merge --ff-only <branch>`. Stop at the first
  branch that fails; the branches above it are not rebased onto a broken base.

Squash plus fast-forward is the default; plain fast-forward or `--no-ff` also work. Pick one, keep
it. A change that must be reviewed alone (a pure move, a deletion, one lesson class) lands as its own
batch, never folded into another.

**Done when:** `main` holds the commit, the worktree and branch are gone, and, once pushed, CI on
`main` is green; until then, the landed tip passed the full suite locally.

## 5. Release

A release is an annotated tag on a `main` commit, pushed, with notes published. No branches merge.

```bash
git tag -a v1.4.0 -m "1.4.0: <one-line summary>"
git push origin v1.4.0
```

- **When:** the agent recommends, the user approves. Recommend one when a consumer needs a version
  to pin, observable behavior changed, three or more roadmap items closed, or two weeks of work sit
  unreleased.
- **Which number:** patch for fixes, minor for anything a consumer can notice. A major is the user's
  decision; never propose one.
- **Order:** bump and write the notes (on `release/x.y.z` if needed), fast-forward `main` after the
  yes, tag that commit, push the tag, publish.
- **A pushed tag never moves.** To change a release, cut the next patch.

**Done when:** the tag is pushed and the notes are published.

## 6. Set it up once

CI, branch protection, a baseline tag and retiring an old `develop` are in
[`references/setup.md`](references/setup.md). Write the rules into `AGENTS.md` or `CLAUDE.md`, once.

**Done when:** the first CI run on `main` has passed.

**Reply:** for an audit, every branch and rule found, whether it earns its keep, and the change to
make; for a setup, the rules written, the CI and protection applied, and the first CI run (Ran).
