---
name: rules
description: "Reference pack of the shared rules other busy-office skills name as rules#<rule>: verify (prove-it-works, fresh-reviewer, test-behavior-not-implementation, fix-root-causes, attack-the-premise, explain-the-number), design, control and output. Read one rule when its Apply when fires."
disable-model-invocation: true
---

# Rules

The shared rules, one short file each in `references/`. Other skills name a rule as `rules#<rule>`
and keep only what is particular to them. Read only the rule whose **Apply when** fires, and name it
in the reply where it changed a decision. Deciding rules (decide-at-the-right-level, stop-on-a-rule)
live in `decide`.

## Verify: claiming, judging, testing, fixing, measuring

| rule | apply when |
|---|---|
| [prove-it-works](references/prove-it-works.md) | Apply before saying done, passing on what a subagent reported, or recommending on a fact: grade each claim Ran, Read or Inferred, and re-run or reopen it before citing it. Not for plain answers. |
| [fresh-reviewer](references/fresh-reviewer.md) | Apply when work is about to be reviewed, verified or judged: the judge is not the builder. Use another model or a fresh context, handed the work and the goal, not the builder's verdict. Not for running the review itself (use review). |
| [test-behavior-not-implementation](references/test-behavior-not-implementation.md) | Apply when writing, changing or keeping a test or check: assert what the code's users can observe, take expected values from the specification, and watch the test fail when that behavior breaks. Not for choosing what to build. |
| [fix-root-causes](references/fix-root-causes.md) | Apply when fixing a bug, a failing check or a wrong number ("fix this error", "it crashes when…"): trace the symptom to where things first went wrong and fix it there, once, where every caller passes. Not for a second fix that failed the same way (rules#attack-the-premise). |
| [attack-the-premise](references/attack-the-premise.md) | Apply when a second fix fails the same check, a finding keeps coming back, or patching goes in circles ("still broken", "one more edge case"): name the belief every fix assumed and test it before another fix. Not for when to stop a round loop (decide#stop-on-a-rule). |
| [explain-the-number](references/explain-the-number.md) | Apply before trusting, reporting or acting on a measured number ("30% faster", a timing, cost, token count, eval score or test count): name what limits it, check the work ran, repeat it at real size, rule out that it measures something else. Not for proving a change works (rules#prove-it-works). |

## Design: shaping code and data

| rule | apply when |
|---|---|
| [subtract-before-you-add](references/subtract-before-you-add.md) | Apply when sizing a change, refactoring, or tempted to add a layer, option, file, dependency or rule: remove what the change makes dead first, then make the smallest diff that solves the asked problem. Never cuts validation or security. Not for reviewing a finished diff (review's over-building lens). |
| [model-the-domain](references/model-the-domain.md) | Apply when writing stateful logic, adding one more if/else case or flag, or checking a value's shape in several places: name the data's states and rules first, then encode them in one structure instead of scattered conditionals. Not for small code that will not grow, or for naming terms. |
| [boundary-discipline](references/boundary-discipline.md) | Apply when writing validation, parsing, error handling, a framework adapter or a call into another module, or adding a null check or catch: validate once where data enters, trust internal types, keep business logic pure, handle errors where something can act. Not for designing the types themselves (rules#model-the-domain). |
| [make-operations-idempotent](references/make-operations-idempotent.md) | Apply when designing a command, handler, job, migration or loop step that may be retried, replayed or interrupted: running it twice, or resuming it halfway, must end in the same state as one clean run. Not for read-only queries. |
| [evolve-without-breaking](references/evolve-without-breaking.md) | Apply when renaming, retyping or removing stored data, a contract or an API field, bumping a version, or when a newer layer touches what an older one declared: classify it safe, expand-contract or destructive; add, never remove or retype in place; versions tell the truth. Not for retry safety (rules#make-operations-idempotent). |
| [separate-before-serializing](references/separate-before-serializing.md) | Apply when two workers, agents or processes collide on a shared file, branch, worktree, database, port or folder and a lock or queue looks like the fix: give each its own copy first, merge at one named point, and serialize only what is truly one thing. |

## Control: the cost of running

| rule | apply when |
|---|---|
| [guard-the-machine](references/guard-the-machine.md) | Apply before spawning agents, fanning out a workflow script, running a full suite or long command, or writing an agent's shell commands: at most 3 agents unless the user opts into more, one full suite at a time, short local commands that cannot hang. Not for picking a model (run-agents#brief). |
| [guard-the-context-window](references/guard-the-context-window.md) | Apply when a task means reading a lot (a search across many files, long logs, transcripts, a big diff) or the session runs long: bulk reading goes to a subagent or script; keep the summary. Not for reading one known short file. |
| [standard-first](references/standard-first.md) | Apply before writing a domain rule, or asking the user one, that an outside authority may settle (rounding, retention, corrections, formats; a law, a standard, how established products behave): open sources by authority, quote them, label each point settled, default or open. Not for technical choices. |

## Output: what a person reads and what you leave behind

| rule | apply when |
|---|---|
| [names-first](references/names-first.md) | Apply when writing anything a person will read (a reply, summary, question, page or approval request): say what a thing is in plain words first, then its code, id or path. Not for machine files, configs or command lines. |
| [write-nothing-unasked](references/write-nothing-unasked.md) | Apply when reviewing or auditing someone else's project or loop ("look at my repo", "audit my loop"): write nothing into it, run none of its code unless asked, read bounded, and leave a receipt. Not for changing a project the user asked you to change (start). |
| [encode-lessons-in-structure](references/encode-lessons-in-structure.md) | Apply when the same mistake or correction happens twice ("I already told you", "again"), or you would write an instruction that already exists: make it a type, a check or a test; prose only for judgment calls. Not for running the repair (fix-for-good) or finding lessons in a session (lessons-learned). |
