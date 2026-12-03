---
name: principle-model-the-domain
description: "Apply when writing stateful logic, or when code branches a lot or repeats an assumption about a value's shape across files: name the data shape first, then encode the domain in one structure — a state machine, a typed model, a table or registry, the right collection — instead of scattered conditionals."
---

# Model the domain

**Apply when** you write stateful logic, add one more case to an if/else chain, add a flag that must
agree with another, or check a value's shape in more than one place.

**The rule.**

- **Name the data shape before the code:** the states, what moves between them, what must never be
  possible, and how the data is read.
- **Encode it in one structure** that makes the wrong states impossible to write:
  - a state machine instead of scattered booleans, phases and lifecycle checks;
  - a typed model instead of loose parameters and repeated shape guesses;
  - a table, map or registry instead of branches spread across files;
  - a tagged union for "exactly one of these";
  - the collection the access pattern needs: an index, a queue, a set, a tree.
- **Organise by domain knowledge, not by step.** A module owns one body of rules. Modules named
  load, validate, transform and save repeat the same rules in every step.
- **Do not force it.** Clear local code that will not grow stays as it is. An abstraction that adds
  indirection without removing a branch, a duplicate rule or an invalid state is a cost.

**Why.** A structure that matches the domain deletes branches and makes bad states unrepresentable.
Choosing it while writing is cheap; recovering it later is a refactor that keeps being deferred.

**The sign you skipped it.** A feature that grows an if/else chain by one case; two booleans kept in
sync by hand; the same field check copied into three files; modules named after phases.
