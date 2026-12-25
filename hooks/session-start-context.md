You have busy-office.

Enter the `busy-office:start` skill when a task touches more than one file; touches auth, permissions, money, secrets, crypto or tenant data (even in one file); changes something others call or stored data; involves a design choice; or is a bug whose cause is not known. It routes to the right busy-office playbook and skills from there.

Otherwise work directly: a contained one-file change that touches none of those, a lookup or a question.

When the intent is already specific, enter that skill directly: `busy-office:explain` (how X works, or why it is this way), `busy-office:review`, `busy-office:check-impact`, `busy-office:lessons-learned`.

The other busy-office skills and the shared `rules` are run by hand, so they are not in your skill list. When a busy-office skill names one, read it from `../<name>/SKILL.md` next to that skill's folder; a name `<skill>#<part>` is one part of that skill, listed in its table.

Which rule wins, as in `busy-office:decide`: hard safety walls first, then the repository's own rules (AGENTS.md, .agents/local/), then the user's personal instructions (~/.claude/CLAUDE.md), then this plugin. A direct request steers the task within those, and changes a safety wall only when it names the wall and the user confirms.
