---
name: principle-evolve-without-breaking
description: "Apply when renaming, retyping or removing stored data, a contract or an API field, bumping a version, or when a newer layer touches what an older one declared: classify it safe, expand-contract or destructive; add, never remove or retype in place; versions tell the truth. Not for retry safety (principle-make-operations-idempotent)."
disable-model-invocation: true
---

# Evolve without breaking

**Apply when** you add, rename, retype, narrow or remove a field, table, state, event or operation
that something else stores, calls or extends; write a migration; bump a version; or an extension, a
plugin or a newer release touches what a lower layer declared.

**The rule.**

- **Classify the change first.** Unsure means not safe.
  - **Safe:** additive and online (a new table, a nullable field, a widened type, a new optional
    value).
  - **Expand-contract:** a rename, a narrowed type, a newly required field, a changed uniqueness.
    Two releases: add the new shape and backfill or dual-write; remove the old shape later.
  - **Destructive:** a drop, a removed value or state, deleted history. Never automatic.
- **Never remove or retype in place.** Add the new shape, backfill, deprecate the old, remove it in
  a later major after a deprecation window.
- **Versions tell the truth.** Patch: no shape change. Minor: additive. Major: anything breaking. A
  published major is immutable; a breaking change ships as a new major alongside the old one.
- **A destructive step needs an explicit opt-in, a backup and a reversibility statement**
  (reversible with its reverse script, or not).
- **A higher layer or a newer version never widens permissions in a patch.** An extension is never
  looser than what it extends; a wider grant is at least a minor, approved again on upgrade.
- **Consumers require a version range; providers pin what they ship.**
- **Data migrations are idempotent and resumable** (`principle-make-operations-idempotent`).
- **Live database migrations avoid the locking shapes** in
  [references/live-ddl.md](references/live-ddl.md).

**Why.** Every layer and consumer above a change was built against what it declared, and most of
them are not in your diff. Adding keeps them working; removing or retyping breaks one nobody here
can see.

**The sign you skipped it.** A field gone in a minor release; "just rename the column"; "nobody uses
that"; a patch that changes a type; a migration with no reverse and no backup.
