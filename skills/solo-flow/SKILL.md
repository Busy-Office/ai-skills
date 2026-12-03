---
name: solo-flow
description: "Use when setting up or auditing git branching and releases for a repository with one writer (one agent or loop); choosing GitFlow, GitHub Flow or trunk-based; writing git rules for AGENTS.md; isolating work in worktrees; or after branch drift or a forgotten back-merge. Prescribes one main branch, local work branches, tags for releases."
---

# Solo flow

**Use it** to set up or audit git conventions for a repository with one writer (one agent or loop,
no other people committing), to write its git rules, or after branch drift or a forgotten
back-merge.

GitFlow's extra branches coordinate people who would otherwise collide. One writer has no one to
coordinate with, and every extra branch is state to track for no return. Solo flow is trunk-based
development for this case: one branch (`main`), short-lived local work branches, CI plus one
fresh-context review as the checks, and releases as tags on `main`.

## First: is a second branch justified?

Ask what, outside the agent, reads in-progress state before a release tag exists: another agent,
another repository, a staging deploy.

- Nothing (the usual case): one branch. `main` holds only commits that passed the full suite.
- Something: keep `develop` and `main` (GitLab Flow) and use
  [`references/two-branch-variant.md`](references/two-branch-variant.md) instead.

Name the consumer. "It felt safer" or "we might want it later" is not one.

## The model

| branch | where | purpose | reaches `main` by |
|---|---|---|---|
| `main` | remote, default | the only shared state; every commit passed the full suite | — |
| `feat/*`, `fix/*`, `chore/*` | local, own worktree | one unit of work | a local landing; never pushed |
| `release/x.y.z` | local, own worktree, minutes | the bump and notes, only when they take more than one commit or the user wants to read the notes first | fast-forward, then discarded |

- **Automatic:** local branches and commits, running checks, deleting merged local branches.
- **Needs the user's yes to the tip you showed**, unless the repository's instructions authorise it:
  landing on or pushing `main`, tags and releases, CI configuration, repository settings.
- **Never:** force-push or delete `main`, or commit to it without the suite having run on that
  commit.

## Worktrees

- The primary checkout stays on `main` and never switches branch. Merges and pushes run there
  (`git -C <primary> …`), since a branch can be checked out in one worktree only.
- Each unit of work gets a worktree off `main`, outside the repository so scanners never see a
  nested copy: `git worktree add ../<repo>.wt/<slug> -b feat/<slug> main`.
- The worktree lives as long as its branch. Landing removes both.
- `git worktree list` is the inventory of work in flight. At the start of a session, an entry that
  is not the current item is an orphan: resume it if it holds work worth keeping, else remove it.
  `git worktree prune` clears entries whose folder is gone. Read a dirty worktree before removing
  it; never `--force`.
- Items that touch different files may build in parallel worktrees. They still land one at a time.
- A worktree is a fresh checkout: install dependencies again (use a shared cache). Gitignored files
  are missing; keep the agent's state in the primary and use absolute paths. With submodules, keep
  one worktree at a time.

## Landing

1. Fetch and fast-forward `main` in the primary.
2. Create the work branch in a new worktree.
3. While building, run only the fast checks (typecheck, lint).
4. Before landing: the full suite once in the worktree, and one independent review of the whole diff
   (`principle-fresh-reviewer`). No pull request means no ceremony, not no review.
5. Squash to one commit (`git reset --soft $(git merge-base HEAD origin/main) && git commit`).
   Rebase if `origin/main` moved, and run the suite again if it did.
6. On the yes, `git merge --ff-only <branch>` in the primary, push `main`, remove the worktree and
   branch.
7. The commit message is the record: items closed, net line change, decisions, and a release
   recommendation when one is due.
8. Hand-offs cite the exact `main` commit, never "whatever is on main".

Squash then fast-forward is the default; plain fast-forward or `--no-ff` also work. Pick one and keep
it.

## Releases

A release is an annotated tag on a `main` commit, pushed, with published notes. No branch merges.

```bash
git tag -a v1.4.0 -m "1.4.0: <one-line summary>"
git push origin v1.4.0
```

- **When:** the agent recommends, the user approves. Recommend one when a consumer needs a version
  to pin, a public behaviour changed, three or more roadmap items closed, or two weeks of work are
  unreleased.
- **Version:** patch for fixes, minor for anything a consumer can observe. A major is the user's
  call; never recommend one.
- **Steps:** bump and write notes (on `release/x.y.z` if needed), fast-forward `main` on the yes,
  tag that commit, push the tag, publish.
- **Tags never move.** A changed release is a new patch.

## Setting it up

CI, branch protection, the baseline tag and removing an old `develop` branch are in
[`references/setup.md`](references/setup.md). Write these rules into `AGENTS.md` or `CLAUDE.md`
once.

**Reply:** for an audit, each branch and rule found, whether it earns its keep, and the change to
make; for a setup, the rules written, the CI and protection applied, and the first CI run (Ran).
