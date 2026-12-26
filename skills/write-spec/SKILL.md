---
name: write-spec
description: "Use before building behavior users or systems see (module, flow, amounts, access, refusals), for a functional spec, or before asking about a rule a law or standard may settle. Writes one page of id'd rules, each test-cited. Not for refactors, fixes, a vague goal (prioritize#purpose) or restating a request (in-your-own-words)."
disable-model-invocation: true
---

# Functional design

**Use it** at step 3 of `feature`, and in a project's own module playbooks, when the batch adds or
changes behavior visible outside the code. Skip it for a copy, layout or tooling change.

The page is where a module's rules are decided, each with its source. Decision records stay for
architecture.

## Where the page lives

Default `docs/design/<area>.md`, one file per area. A project may choose another place (say a
`design.md` per package): it names it in `AGENTS.md` or `CLAUDE.md` and passes it to the check.
Data names follow the project's naming rules.

## What goes on the page

One page for the next batch and its open points; built parts stay as written. One line per rule.
These `## ` headings, in order; drop any the batch does not touch:

1. **Purpose and users:** two or three lines on who uses it and for what job.
2. **Objects and states:** the records; one state machine, its moves and what it never allows
   (`rules#model-the-domain`).
3. **Flows:** each job step by step, including cancel, reverse and correct.
4. **Rules:** `- **AR-R12** (settled: <source>) <rule>`, or a table row `| AR-R12 | settled | … |`.
   Id: area prefix, `-R`, a number. Only this section defines rules; ids elsewhere are references.
   Label each settled, default or open, with its source (`rules#standard-first`). Never reuse
   or renumber an id; strike out a dropped rule (`- ~~**AR-R12** …~~`), never delete it.
5. **Permissions:** who may make each move, and who may not.
6. **Data:** new or changed fields, types and keys.
7. **Calculations:** every formula with a worked example whose expected figures you wrote by hand
   (`rules#test-behavior-not-implementation`).
8. **Integrations and events:** what goes out and comes in, and when.
9. **Refusals:** each one, its code, and the rule it enforces.
10. **Non-functional:** volumes, response times, audit, retention, where they matter.
11. **Screens:** only if the batch adds or changes one: its job, and what `loading`, `empty`, `error` and
    `ready` show. How it looks and is built is `design-ui`'s job, not this page's.
12. **Acceptance:** a scenario matrix, one row per rule. Columns: the cases that apply to the
    area's rules, for example the normal case, the limits, undo and redo in any order, past and
    future dates, two users at once, each role; plus the repository's own columns. Every cell
    holds a named test, "not applicable: why", or a listed gap. Expected values come from the
    source, never from the code under test.
13. **Open points:** each open rule as a question with your recommended answer.

## Steps

1. **Read** the area's design, its code and the request. **Done when:** you know what the batch changes.
2. **Settle what sources can settle** (`rules#standard-first`). Knowledge repositories mounted
   (`.agents/local/knowledge.json`) → ask `manage-knowledge#find` before searching the web. A T1 or T2
   card can settle a rule: cite the card id and its primary source. T3, T4 or expired → open the
   primary sources first. **Done when:** only real choices are left open.
3. **Write the page** for the batch, plain words before ids (`rules#names-first`). **Done when:**
   every rule has an id, a label and a source.
4. **Ask once.** The user approves the scope and the open points in one ask; settle
   each point at the right level (`decide#decide-at-the-right-level`). Build nothing that rests
   on an open point until it is answered. **Done when:** no open point blocks the batch.
5. **Build to it.** Every test title cites its rule id, for example
   `"AR-R12 a credit note cannot exceed its invoice"`. An open rule needs no test until settled.
   Run each test against the real system, not a mock of it (`rules#prove-it-works`).
   **Done when:** each settled or default rule has one.
6. **Run the check** from the repository root:
   `node <skill-dir>/scripts/check-rule-tests.mjs [--design <path>]... [--tests <path>]...`
   (defaults: `docs/design` and the whole repository). It flags a settled or default rule no test
   cites, a test citing an id no design defines, and an id defined twice under `## Rules`. Add it to
   the project's checks. **Done when:** it passes.
7. **Keep it true.** A behavior change updates the page in the same batch; a change of behavior
   or wording with no rule behind it is an open point. `review` checks the diff against it.
   **Done when:** page and code agree.

**Reply:** the page's path, the batch it covers, the rule count by label (settled / default /
open), each open point with your recommendation, and the check's result (Ran).
