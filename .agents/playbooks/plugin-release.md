---
when: Releasing a new version of this plugin: version bump, changelog, checks, tag and push.
---

### Plugin release

**A release reaches everyone who installed the plugin. Check, ask, then ship.**

1. Work on a release branch in a worktree of its own.
2. Bump the version in every place the plugin states it (for a Claude Code plugin,
   `.claude-plugin/plugin.json` and the marketplace file). Every copy must agree.
3. Write the changelog entry for someone who uses the plugin: what changed for them.
4. Run the plugin's checks one at a time, from the repository's own list (for example in its
   `AGENTS.md`).
5. `busy-office:review` on the release diff.
6. Commit, then rebase onto the main branch, so the tip you show is the tip that ships. The rebase
   moved the tip → run the checks again on it.
7. Ask the user one yes/no that names the version and the tip, unless their written standing yes
   covers this release (`principle-decide-at-the-right-level`).
8. On the yes, or under the standing yes, for that tip: fast-forward the main branch, tag it as the repository names its
   tags, push both, update the installed copy, and restart the session. After the restart,
   confirm the loaded skills come from the new version.

**Reply:** the version, the tag, the checks (Ran), whether the release is asked for or done, and
what people who installed it will notice.
