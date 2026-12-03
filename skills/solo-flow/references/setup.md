# Setting up solo flow

Read this when you set solo flow up in a repository, or audit its CI and branch protection.

## Steps

1. **Baseline tag.** If `main` already holds released code, tag its tip before anything else, so
   nothing already shipped looks unreleased.
2. **CI.** One workflow on push to `main`: install from the lockfile, build, lint, typecheck, unit
   tests and the project's security check. Upload test output on failure, so the next reader sees
   why without re-running it. A failing run on `main` blocks everything after it.

   A second, separate workflow runs on tag push (`v*`) to publish a release. Keep them apart: the
   per-commit one gates every change; the per-tag one runs only at release time.

   Confirm the first run passes before you rely on it.
3. **Branch protection.** Do not require a pull request on `main`: there is no second reviewer, and
   an approval the agent gives itself is approval in name only. Do make GitHub enforce the checks and
   forbid force-pushing or deleting `main`. These cost nothing in speed and stop an interrupted
   check from landing a red commit:

   ```bash
   gh api -X PUT repos/<org>/<repo>/branches/main/protection \
     -F required_pull_request_reviews=null \
     -F restrictions=null \
     -F enforce_admins=false \
     -F allow_force_pushes=false \
     -F allow_deletions=false \
     -f required_status_checks[strict]=true \
     -f 'required_status_checks[contexts][]=<your CI job name>'
   ```

   Check for a `CODEOWNERS` file. It can impose a review requirement on its own, whatever the branch
   protection says.
4. **Rules.** Write the solo-flow rules into the agent's instruction file once (`AGENTS.md` or
   `CLAUDE.md`). Put the release-trigger rules in one place the agent reads before it picks work, not
   in two copies. Include the worktree rule: the primary checkout stays on `main`, work happens in
   `../<repo>.wt/<slug>`, and each session starts by listing worktrees.
5. **Ignore the agent's own state.** `.gitignore` its state files and tool output.
6. **Remove an old `develop` branch** (or any stale integration branch) only after every commit on it
   is accounted for:

   ```bash
   git merge-base --is-ancestor develop main && echo "safe to delete"
   ```

   If that fails, list the missing commits with `git log main..develop`. Some may have landed as
   cherry-picks under another hash. `git patch-id` matches commits by the content of their diff:

   ```bash
   git log main..develop --format=%H | git patch-id --stable
   git log --format=%H -20 main | git patch-id --stable
   ```

   A patch id on both sides means that commit already landed. Delete the branch only when every
   commit is accounted for one way or the other.
