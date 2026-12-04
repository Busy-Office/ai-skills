---
name: functional-design
description: "Use before building new business behavior (a new module, a deeper flow, new rules for records, money, permissions or refusals), or when asked for a functional design or spec. Writes one page per batch: rules with stable ids, each settled, default or open, each tied to a named test."
---

# Functional design

**Use it** at the start of `feature` when the work adds or changes behavior a user or another
system can observe and passes the router's entry test, and in a project's own module playbooks. Skip it for a refactor, a bug fix that restores a written rule, or a change
to copy, layout or tooling.

The design is the source of truth for a module's rules. A rule decision lives in the design, with
the source it rests on, not in a decision record. Architecture decisions keep their records.

## Where it lives

Default `docs/design/<area>.md`, one file per area. A project may set its own path, for example a
`design.md` in each package; it names the path in its `AGENTS.md` (or `CLAUDE.md`) and passes it
to the check. Data names follow the project's naming rules.

## The page

One page. It covers the next batch and its open points only; what is already built stays as it is
written. One line per rule. Each section is a `## ` heading named as below, in this order; leave
out a section the batch does not touch:

1. **Purpose and users:** who uses it, for which job, in two or three lines.
2. **Objects and states:** the records, and one state machine with its moves and what is never
   possible (`principle-model-the-domain`).
3. **Flows:** the business jobs, step by step, including cancel, reverse and correct.
4. **Rules:** `- **AR-R12** (settled: <source>) <rule>`, or a table row `| AR-R12 | settled | … |`.
   Only this section defines a rule; ids elsewhere on the page are references. A short area
   prefix, `-R`, a number. An id is never reused or renumbered; a dropped rule is struck through
   (`- ~~**AR-R12** …~~`), not deleted. Label each rule settled, default or open, with its source
   (`principle-standard-first`).
5. **Permissions:** who may do each move, and who may not.
6. **Data:** fields, types and keys that are new or changed.
7. **Calculations:** each formula with a worked example, the expected figures written by hand
   (`principle-test-behavior-not-implementation`).
8. **Integrations and events:** what it sends and receives, and when.
9. **Refusals:** each refusal, its code and the rule it enforces.
10. **Non-functional:** volumes, response times, audit, retention, where they matter.
11. **Screens:** only when the batch adds one.
12. **Acceptance:** a scenario matrix; each rule maps to a named test.
13. **Open points:** each open rule as a question with your recommendation.

## Steps

1. **Read** the current design for the area, the code it describes and the request.
2. **Study the rules first** (`principle-standard-first`). Only open points reach the user.
3. **Draft the page** for the batch. Plain words first (`principle-names-first`).
4. **One ask per design.** The user approves the scope and the open points, nothing else. Settle
   each open point at the right level (`principle-decide-at-the-right-level`).
5. **Build against it.** Each test title cites its rule id, e.g. `"AR-R12 a credit note may not
   exceed its invoice"`. An open rule needs no test until it is settled.
6. **Check** from the repository root: `node <skill-dir>/scripts/check-rule-tests.mjs
   [--design <path>]... [--tests <path>]...` (defaults `docs/design` and the whole repository). It
   reports a settled or default rule no test file cites, a test citing an id no design defines, and
   an id defined twice under `## Rules`. Add it to the project's checks.
7. **Keep it current.** A behavior change updates the design in the same batch. `review` checks the
   diff against it.

**Reply:** the design's path, the batch it covers, the rule count by label (settled / default /
open), the open points with your recommendation, and the check's result (Ran).
