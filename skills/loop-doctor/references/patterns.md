# Prescriptions

Patterns seen working in real scheduled loops. Each: what it fixes, what it is, what it costs.
Prescribe one only when it closes a finding; never hand over the list.

## Who owns "done"

| pattern | fixes | what it is | cost |
|---|---|---|---|
| **Fresh-context falsifier** | the builder grading its own work | a separate read-only agent with no memory of the build, whose goal is defects found; optionally on a different model tier | one agent per tick; a rubric |
| **Default-FAIL criteria** | ticked by assertion | every gate item starts FAIL and flips only when the record cites a test output or sha | a gate file format |
| **Planted defect** | a verifier that rubber-stamps | one gate item exists only to be caught; if it passes, the verifier is broken | one fixture |
| **Red-proved gates** | gates that check nothing | a gate is trusted only after it was seen failing on a bad input | one bad input per gate |
| **Machine-checked completion** | "done" drift | done is checked against the whole package, never the last diff or the actor's word | a deterministic check |

## Selection

| pattern | fixes | what it is | cost |
|---|---|---|---|
| **Deterministic target** | busywork, cherry-picking | the first failing scenario, else the first failing gate finding | an ordered list kept current |
| **Counter with a tie-break** | many loop kinds, many triggers | one queue, one tick; the kind chosen by counter ("every 3rd…, every 12th…"), "later rows win" stated | the counter lives in the state file |
| **Triage first** | new asks skipping the queue | every wake triages new input into the roadmap before dispatching | one step per wake |
| **Steady state is allowed** | manufactured work | with nothing unblocked, record "nothing done" or run a bounded explore | none |
| **Re-plan from intent, as proposals** | a loop only a person can renew; drift from purpose | the empty-queue ladder's rung 2 (`tick-model.md`) | an intent worth reading; a proposal format |
| **Periodic objective review** | purpose drift on long runs | on a counter, re-read intent against the roadmap and emit gated proposals | one counter rule |

## State and records

| pattern | fixes | what it is | cost |
|---|---|---|---|
| **One state file with an archive sweep** | growing wake cost | everything the next tick needs in one file; old entries move to an `-archive` sibling past a threshold | the sweep rule |
| **Resume separate from log** | re-reading history each tick | a short, rewritten resume file beside an append-only log not read at wake | two files, clear roles |
| **Journal as the source** | two sources of truth | append-only records; indexes and status pages are rebuilt from them and compared | a rebuild script and its test |
| **Closed outcome words** | stuckness hidden in prose | each tick records one word from a fixed set (landed, logged, refused, reverted…), vague words rejected | one recording command |
| **Sentinels in the resume file** | a stop rule tripped forever by an old line | terminal markers live in a rewritten file, never an append-only log | moving the marker |

## Budgets and stopping

| pattern | fixes | what it is | cost |
|---|---|---|---|
| **Listed outcomes with a stop evaluator** | loops that never conclude | `green · stopped:budget · stopped:no-progress · stopped:repeat-failure · stopped:scope · stopped:policy · escalated · abandoned`, each produced by a rule | the rules |
| **Session budget as a gate item** | endless retry | "≤ N sessions", counted from the journal; spent reopens the item | one counter |
| **Change budget, lower only** | scope creep inside a tick | caps on files, dependencies, permissions, migrations; a task may lower them, raising needs an escalation answer | a diff-size check |
| **Agents-per-tick cap** | runaway fan-out | a hard number in the loaded rules | none |
| **Green or reverted** | cascading breakage | one commit per tick; a red tree is reverted, never handed on | revert discipline |

## Human gates

| pattern | fixes | what it is | cost |
|---|---|---|---|
| **Log fail-closed and continue** | a loop blocked for days | record the safe assumption and why, proceed, the person overrules later in the gate log | a gate log someone reads |
| **Escalation classes named once** | one class worded three ways | one-way doors listed in the loaded rules, pointed to elsewhere | one consolidation |
| **Kill switch and steer** | "edit the rules" as the only off switch | a halt file or halt / resume / steer commands checked first at wake | one check |

## Drift

| pattern | fixes | what it is | cost |
|---|---|---|---|
| **Thin rules file, one loaded playbook** | the same rules rendered three times | the rules the tick obeys live in one loaded file; others point to it in one line | one refactor |
| **Playbook and archive** | very long playbooks | current loops only; retired loops and settled essays move to an archive | a sweep |
| **Assumptions expire** | stale premises | each assumption carries a review date; an expired one becomes a gate | a date each |
| **Corrections in place** | trust erosion | a rule found false says so where it stood, not silently rewritten | none |
