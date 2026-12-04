---
name: principle-model-the-domain
description: "Apply when writing stateful logic, adding one more if/else case or flag, or checking a value's shape in several places: name the data's states and rules first, then encode them in one structure instead of scattered conditionals. Not for small code that will not grow, or for naming terms."
---

# Model the domain

**Apply when** you write stateful logic, add another case to an if/else chain, add a flag that must
stay in step with another, or check the same value's shape in more than one place.

**The rule.**

- **Name the shape before writing code:** the states, the moves between them, what must never
  happen, and how the data will be read.
- **Put it in one structure** where wrong states cannot be written:
  - a state machine, not scattered booleans and lifecycle checks;
  - a typed model, not loose parameters and shape guesses;
  - a table, map or registry, not branches spread across files;
  - a tagged union for "exactly one of these";
  - the collection the access pattern needs: an index, a queue, a set, a tree.
- **A value with a unit is a type.** Money is a whole number of the currency's smallest unit plus
  the currency, at that currency's official decimals (0, 2 or 3). At the edges it is decimal text
  (`"500.00"`); more decimals than the currency has are refused, not rounded. No float anywhere on
  its path, one money library for the project, rounded once.
- **Group code by what it knows, not by step.** One module owns one body of rules. Modules named
  load, validate, transform and save each repeat the same rules.
- **Do not force it.** Clear local code that will not grow stays as it is. An abstraction that adds
  a layer without removing a branch, a duplicated rule or an impossible state is cost.

**Why.** A structure that matches the domain deletes branches and makes bad states impossible to
represent. Picking it while writing is cheap; recovering it later is a refactor that keeps slipping.

**The sign you skipped it.** A feature that grows an if/else chain by one case; two booleans
kept in sync by hand; the same field check in three files; modules named after processing steps;
`parseFloat` or `toFixed(2)` on an amount.
