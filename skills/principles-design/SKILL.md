---
name: principles-design
description: "Pack of 6 shared rules for shaping code and data: subtract-before-you-add, model-the-domain, boundary-discipline, make-operations-idempotent, evolve-without-breaking, separate-before-serializing. Named by other skills as principles-design#<rule>."
disable-model-invocation: true
---

# Design principles

Load when you shape code or data: sizing a change, modelling state, drawing a boundary, making an
operation safe to repeat, changing stored data or a contract, or two workers colliding on one thing.
Each rule is one short file in `references/`; read only the one whose **Apply when** fires, and name
it as `principles-design#<rule>` in the reply where it changed a decision.

| rule | apply when |
|---|---|
| [subtract-before-you-add](references/subtract-before-you-add.md) | Apply when sizing a change, refactoring, or tempted to add a layer, option, file, dependency or rule: remove what the change makes dead first, then make the smallest diff that solves the asked problem. Never cuts validation or security. Not for reviewing a finished diff (review's over-building lens). |
| [model-the-domain](references/model-the-domain.md) | Apply when writing stateful logic, adding one more if/else case or flag, or checking a value's shape in several places: name the data's states and rules first, then encode them in one structure instead of scattered conditionals. Not for small code that will not grow, or for naming terms. |
| [boundary-discipline](references/boundary-discipline.md) | Apply when writing validation, parsing, error handling, a framework adapter or a call into another module, or adding a null check or catch: validate once where data enters, trust internal types, keep business logic pure, handle errors where something can act. Not for designing the types themselves (principles-design#model-the-domain). |
| [make-operations-idempotent](references/make-operations-idempotent.md) | Apply when designing a command, handler, job, migration or loop step that may be retried, replayed or interrupted: running it twice, or resuming it halfway, must end in the same state as one clean run. Not for read-only queries. |
| [evolve-without-breaking](references/evolve-without-breaking.md) | Apply when renaming, retyping or removing stored data, a contract or an API field, bumping a version, or when a newer layer touches what an older one declared: classify it safe, expand-contract or destructive; add, never remove or retype in place; versions tell the truth. Not for retry safety (principles-design#make-operations-idempotent). |
| [separate-before-serializing](references/separate-before-serializing.md) | Apply when two workers, agents or processes collide on a shared file, branch, worktree, database, port or folder and a lock or queue looks like the fix: give each its own copy first, merge at one named point, and serialize only what is truly one thing. |

A rule two skills need lives once, here; a skill names it and keeps only what is particular to it.
