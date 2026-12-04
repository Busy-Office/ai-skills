# Project playbooks

A repository keeps its own playbooks in `.agents/playbooks/`, one Markdown file per playbook.

## Frontmatter

- `when:` one sentence naming the requests the playbook serves. Every project playbook needs one.
- `extends:` optional. The bundled playbooks it builds on, comma-separated.

A project playbook is one more kind of work for question 2. Choose it when its `when:` matches the
request, on its own or alongside the bundled playbook it extends.

## Extending a bundled playbook

1. First run `node <this skill's dir>/scripts/check-playbooks.mjs` from the repository root, and
   report every line it prints. It flags a playbook with no `when:`, a base this plugin has no
   playbook for, and a change whose quoted text the base no longer contains.
2. Copy the bundled steps into the todos.
3. Apply each change at the step it quotes. A change is a list item that starts with `**After**`,
   `**Before**`, `**Replace**` or `**In**`, followed by the bundled step's own words in straight
   quotes.
4. Never guess where an unanchored change belongs; report it.
5. Stop where the project playbook says to stop.

## Replacing a bundled playbook

A file with the same name as a bundled playbook and no `extends:` replaces that playbook whole.
Nothing checks it for drift, so prefer `extends:`.
