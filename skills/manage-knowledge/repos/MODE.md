# Repos

Mounts are entries in the project's `.agents/local/knowledge.json`. The script writes that file and
nothing else: no product file, and never the mounted repository. A mount is a folder you already have;
cloning or updating it is `manage-git`'s job.

| job | command, from the project's root |
|---|---|
| list | `node <skill-dir>/scripts/kb.mjs repos list` |
| add | `node <skill-dir>/scripts/kb.mjs repos add <folder> [--pin] [--curator]` |
| pin | `node <skill-dir>/scripts/kb.mjs repos pin <id>` |
| check | `node <skill-dir>/scripts/kb.mjs repos check` |
| remove | `node <skill-dir>/scripts/kb.mjs repos remove <id>` |

## Rules

- **Add** refuses a folder that is not a valid knowledge repository, and says what is wrong. The path is
  stored relative to the config, or as `~/…` when the project is outside your home folder, so no user name
  ends up in the project.
- **Read-only unless marked.** `--curator` marks a mount for `manage-knowledge#capture`. Add it only when
  the user asks to write cards there.
- **Pin** records a checksum of everything a reader relies on. After any change, its cards count as T4
  until someone looks at the change and pins again. Never pin again only to clear the warning.
- **Check** validates each mount with this skill's own validator, never with a script from the mount.
  Fix the repository, not the config; cards past `review_by` are listed for `manage-knowledge#tidy`.
- **Remove** drops the entry only. The folder and the product stay as they are.

**Reply:** the mounts with their access, card count and health (Ran); what you added, pinned or
removed; and each problem with its fix.
