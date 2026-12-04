# Two shared branches

Use this only after naming what, outside the agent, reads unreleased work before a tag exists:
another agent, another repository, a staging deploy. With no such reader, `main` alone is simpler
and leaves nothing to keep in sync.

The shape is GitLab Flow, not GitFlow: no long-lived feature branches, no hotfix branch, no pull
requests. It adds one integration branch between local work and the tagged branch.

## The branches

| Branch | Lives | Holds | Who moves it |
|---|---|---|---|
| `develop` | remote, default | landed work; what the outside reader sees before a release | the agent, once checks pass and the user said yes to the tip shown (unless the repository's instructions allow landing without it) |
| `main` | remote | the tagged branch consumers pin; moves only at a release | the agent, after the user approves the release |
| `feat/*`, `fix/*`, `chore/*` | local only | one unit of work | never pushed |
| `release/x.y.z` | local, short | the version bump and notes | merged into `main`, then back into `develop` |

## What differs from one branch

- Work lands on `develop` the way it would land on `main`: fast checks while building, the full
  suite and one fresh review before landing.
- CI runs the same suite on pushes to both `develop` and `main`. A red run on `develop` blocks
  everything after it.
- A release is a merge: cut `release/x.y.z` from `develop`, bump and write notes, get the yes, merge
  into `main`, tag `main`, **then merge `main` back into `develop`**.
- That back-merge is the one extra step, and the one that gets forgotten. Miss it and a fix made
  during the release ships, then disappears in the next release cut from `develop`. Make it a
  numbered step of the release, never a separate chore.

Everything else is unchanged: who may do what, local branches and worktrees, when to release, and
[`setup.md`](setup.md).
