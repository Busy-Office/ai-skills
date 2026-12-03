# Project playbooks

A repository keeps its own playbooks in `.agents/playbooks/`, one Markdown file each.

## Frontmatter

- `when:` one sentence naming the requests the playbook serves. Every project playbook has it.
- `extends:` optional. The bundled playbook names it builds on, comma-separated.

A project playbook joins the kinds of work in question 2. Pick it when its `when:` matches the
request, alone or beside the bundled playbook it extends.

## Extends

1. Run `node <this skill's dir>/scripts/check-playbooks.mjs` from the repository root first. Report
   each line it prints. It names a playbook with no `when:`, a base this plugin has no playbook
   for, and a change whose quoted text the base no longer has.
2. Copy the bundled steps into the todos.
3. Apply each change at the step it quotes. A change is a list item starting `**After**`,
   `**Before**`, `**Replace**` or `**In**`, followed by a straight-quoted run of the bundled step's
   own words.
4. Do not guess where an unanchored change belongs. Report it instead.
5. Stop where the project playbook says to stop.

## Replace

A file named like a bundled playbook, with no `extends:`, replaces that playbook whole. It gets no
drift check, so prefer `extends:`.
