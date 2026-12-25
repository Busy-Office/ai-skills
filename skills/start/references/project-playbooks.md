# Project playbooks

A repository keeps its own playbooks in `.agents/playbooks/`, one Markdown file per playbook. A
repository synced with the plugin's `scripts/sync.mjs` keeps them in `.agents/local/playbooks/`
instead, beside a read-only `.agents/vendor/` copy of the bundled ones; `sync.mjs check-sync`
runs the checks below on them.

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
3. Apply each change at the step it names. A change is a list item that starts with `**After**`,
   `**Before**`, `**Replace**` or `**In**`, followed by either a slot (`slot: @verify`) or the
   bundled step's own words in straight quotes. Prefer a slot: it survives rewording.
4. Never guess where an unanchored change belongs; report it.
5. Stop where the project playbook says to stop.

## Slots

A bundled step a repository is likely to change carries a named slot, written `@name` right after
its number. Each slot marks one step per playbook:

| slot | marks | in |
|---|---|---|
| `@pre-build` | the last step before the change is made | `feature`, `bug-fix`, `perf-issue`, `refactor` |
| `@verify` | the step that proves the change works | `feature`, `bug-fix`, `perf-issue`, `refactor`, `milestone-close` |
| `@review-extra` | the review step, where a repository adds reviewers or lenses | `feature`, `bug-fix`, `perf-issue`, `refactor`, `milestone-close` |
| `@pre-land` | the last check before the landing ask | `feature`, `landing` |
| `@land` | the step that lands the approved tip | `landing` |

```
---
when: a feature in this repository
extends: feature, landing
---
- **After** slot: @verify run the contract tests: `npm run test:contract`.
- **Replace** slot: @land land with `./scripts/land.sh <tip>`.
```

`scripts/check-playbooks.mjs` reports a slot that is not one of the five, or that no playbook the
file extends carries.

## Replacing a bundled playbook

A file with the same name as a bundled playbook and no `extends:` replaces that playbook whole.
Nothing checks it for drift, so prefer `extends:`.
