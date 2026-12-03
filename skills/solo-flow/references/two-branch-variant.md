# The two-branch variant

Use this instead of the single-`main` model only after you have named what, outside the agent, reads
integration state before a release tag exists: another agent, another repository, a staging deploy.
If nothing does, the single-branch model is simpler and has one less thing to keep in sync.

This is GitLab Flow's shape, not GitFlow's: no long-lived `feature/*` branches, no `hotfix/*`
branch, no pull requests. It adds one integration branch between local work and the tagged branch.

## The model

| branch | where it lives | purpose | who merges |
|---|---|---|---|
| `main` | remote | the tagged, consumer-facing branch; it advances only when a release is cut | the agent, after the user approves the release |
| `develop` | remote, default branch | where the agent's work lands; what the consumer reads ahead of a release | the agent, after the checks pass and the user's yes to the tip it showed, unless the repository's instructions authorize landing without it |
| `feat/*`, `fix/*`, `chore/*` | local only | one unit of work | never pushed |
| `release/x.y.z` | local, short-lived | the version bump and notes | merged into `main`, then back into `develop` |

## What changes from the single-branch flow

- Work lands on `develop` exactly as it would land on `main`: fast checks while building, the full
  suite and one review before landing.
- CI runs on push to both `develop` and `main`, with the same suite. A failing run on `develop`
  blocks everything after it.
- A release is a merge: cut `release/x.y.z` from `develop`, bump and write notes, get the user's
  yes, merge into `main`, tag `main`, **then merge `main` back into `develop`**.
- The back-merge is the one extra step. Skip it once and a fix made on `main` during a release looks
  fixed to consumers, then comes back in the next release cut from `develop`. Write it into the
  release steps the agent follows, not as a separate manual step.

Everything else carries over from the single-branch model unchanged: the permissions, the local
branches and worktrees, the release triggers, and the set-up steps in `setup.md`.
