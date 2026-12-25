# Anatomy of an intent that steers

An intent earns its place by settling arguments an actor would otherwise guess at. It has six
parts and fits on one page.

| part | what it settles | test that it is real |
|---|---|---|
| **Who** | whose day changes | a named person or role, not "users" |
| **The change** | what is different for them afterward | an outcome (*so that...*), not a thing built |
| **The bet** | why this is the way to get it | one sentence a reasonable person could disagree with |
| **The measure** | how you would know it worked | a number with a unit, or an event you can observe |
| **Non-goals** | what this deliberately is not | at least two, at least one of them tempting |
| **Horizon** | when the measure is checked | a date or a cadence |

Under those, at most **three objectives**, the outcomes this horizon buys, and exactly **one key
focus**: the objective the next few weeks belong to. Everything else waits, on purpose.

## Outcome versus output

This is the most common defect. An output is a thing you build; an outcome is what changes
because it exists.

| output (what most intents say) | outcome (what steers) |
|---|---|
| Ship the export API and the dashboard | An analyst answers a new question in under 10 minutes without asking an engineer |
| Migrate to Postgres | A schema change reaches production the same day, with a rollback |
| Add SSO | A new team uses it the day they sign up, with no ticket |

An intent made of outputs cannot rank anything. Every queue item matches it equally, which is the
same as matching nothing.

## The falsifier

Write the sentence that would prove the bet wrong: "If analysts still send every new question to
an engineer after this ships, the bet was wrong." Without one, the intent can only be restated,
never reviewed, and a loop reading it will always find it satisfied.

## Length and place

One page, in one canonical file that the rules file the actor loads (`CLAUDE.md`, `AGENTS.md`, a
loop's `SKILL.md`) points at. An intent nothing points at is a diary entry; the collector reports
this as `referencedBy`.

## What stays out

- The roadmap. Intent is the why; the roadmap is the what next. In one file, the roadmap wins
  every read.
- Feature lists, architecture and tool choices.
- Hedge words: *world-class, seamless, robust, empower, 10x*. Each marks a claim that was avoided.
  The collector lists them; rewrite every one.
