# Setting up solo flow

Read this to set up solo flow, or to audit its CI and branch protection.

1. **Tag the baseline.** If `main` already holds shipped code, tag its tip first, so nothing already
   shipped shows up as unreleased.

2. **One CI workflow per commit.** On every push to `main`: install from the lockfile, build, lint,
   typecheck, run the unit tests and the project's security check. On failure, upload the test
   output so the next reader sees the cause without re-running. A red run on `main` blocks all work
   after it.

   Put publishing in a second workflow that runs only on a tag push (`v*`). The first gates every
   change; the second runs only at release time.

   Watch the first run pass before trusting it.

3. **Protect `main` without requiring pull requests.** There is no second reviewer, and an approval
   the agent grants itself approves nothing. Do have GitHub enforce the CI checks and refuse
   force-pushes and deletion of `main`. It costs no speed and stops an interrupted check landing a
   red commit:

   ```bash
   gh api -X PUT repos/<owner>/<repo>/branches/main/protection \
     -F required_pull_request_reviews=null \
     -F restrictions=null \
     -F enforce_admins=false \
     -F allow_force_pushes=false \
     -F allow_deletions=false \
     -F 'required_status_checks[strict]=true' \
     -f 'required_status_checks[contexts][]=<CI job name>'
   ```

   Look for a `CODEOWNERS` file too: it can demand reviews on its own, whatever the protection says.

4. **Write the rules once.** Put the branch-and-land rules in the agent's instruction file (`AGENTS.md` or
   `CLAUDE.md`), including the worktree rule: the primary checkout stays on `main`, work happens in
   `../<repo>.wt/<slug>`, and every session starts with `git worktree list`. Keep the release
   triggers in one place the agent reads before it picks work, never in two copies.

5. **Ignore the agent's own state.** Add its state files and tool output to `.gitignore`.

6. **Retire an old `develop`** (or any stale integration branch) only when every commit on it is
   accounted for:

   ```bash
   git merge-base --is-ancestor develop main && echo "safe to delete"
   ```

   If that prints nothing, list what is missing with `git log main..develop`. Some of those commits
   may have landed as cherry-picks under a different hash. `git patch-id` identifies a commit by its
   diff, so a patch id that appears on both sides has already landed:

   ```bash
   git log -p main..develop | git patch-id --stable   # prints: <patch id> <commit>
   git log -p -50 main | git patch-id --stable
   ```

   Delete the branch only once every commit has a match or has been carried over.
