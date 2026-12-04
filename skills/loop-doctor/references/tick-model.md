# One tick

Every scheduled loop, whatever it calls itself, makes the same pass each time it wakes. Map the
project's loop onto these eight stages. The gaps and the double answers are the review.

```mermaid
flowchart LR
  T["trigger<br/>one source · one cadence"] --> W["wake<br/>bounded read · overlap lock"]
  W --> S["select<br/>first of an ordered source · empty-queue rule"]
  S --> A["act<br/>budget per tick"]
  A --> V["verify<br/>separate, fresh context · default FAIL"]
  V --> G["gate<br/>block or log · never self-approved"]
  G --> R["record<br/>one file · written last · archived"]
  R --> X{"re-arm or stop<br/>listed stops · steady state · kill switch"}
  X -- re-arm --> T
```

| stage | answer from the files | where to look |
|---|---|---|
| **trigger** | What fires a tick, how often, in which timezone, on which machine? Exactly one thing? | crontab, launchd plist, a workflow `schedule:`, `/loop 20m`, a driver's sleep, a cloud routine |
| **wake** | What is read first, in what order, how big? Can tick N+1 start while tick N runs? | "read X first" rules, resume or state files, lock files, `flock`, a halt flag |
| **select** | Is the work picked from an ordered source, by a counter, or by the actor's judgment? What happens when nothing is unblocked, and does that path lead back to intent? | ordering rules, tick counters ("every 4th"), "if no unblocked item", an objective review |
| **act** | Who does the work, with what budget (time, agents, cost, change size)? Is a failed item retried with a stated change, up to a limit, stopping on a plateau? | builder agents, "≤ N agents per tick", wall-time caps, "max 3 tries" |
| **verify** | Who decides it worked? A separate, fresh-context, read-only agent? Do criteria start at FAIL? | verifier agents, a definition of done, "run it, don't read it" |
| **gate** | When a person must decide, does the loop block, or log a fail-closed reading and continue? Can the actor approve its own gate? | a gate log, "never self-approve", stop-on-gate flags, escalation classes |
| **record** | What is written at the end, where, and is it the only state the next tick needs? Append-only? Archived? | status, queue or log lines, a commit per tick, outcome words |
| **re-arm or stop** | When does the loop not run again: goal met, budget spent, repeated failure, no progress, kill switch? Does it recognize steady state instead of making work? | sentinels (`STATUS: COMPLETE`, `NEEDS-HUMAN`), max iterations, a halt file |

## The empty-queue ladder

When nothing is unblocked, a healthy loop takes the first rung that applies. Jumping to the last
rung is how busywork starts.

1. **Steady state.** The current roadmap slice is truly done: record "nothing to do" and re-arm.
   This is a valid outcome.
2. **Re-plan from intent.** Read the statement of *why* (an intent file, a charter, an Objective
   section; the roadmap is the *what* and doesn't count) and the roadmap. Draft the next slice as
   proposals, each citing the intent clause it serves, and log one gate for them. The loop never
   edits intent and never accepts its own proposals. A log-and-continue loop may start the safest
   proposal on its fail-closed reading; a blocking loop stops here.
3. **Bounded explore.** A time-boxed investigation that produces a finding, not a change.

No rung 2: only a person noticing the empty queue can renew the loop. Rung 2 with no gate: the loop
writes its own mandate.

## Runway: real stops and stalls

The runway is how long the loop can run unattended and what ends it first.

| real stop (healthy) | stall (the blocker to name) |
|---|---|
| goal met: the exit criteria hold | a person needed for reversible work |
| steady state, by a written rule | a blocking gate and no other work to take |
| a written cap reached | an empty queue with no refill rule |
| the halt file | no re-arm, or no scheduler found |
| a repeated failure or no progress, escalated, while other work continues | a lock with no stale rule (one crash jams every later tick) |
| | "continue" typed by a person |
| | a selection rule the loop skips without saying so |

A one-way door that is logged and worked around is neither: the loop continues. A loop that skips
its own selection rule is the worst stall, because it keeps running.

## The three questions

Each must be answered in exactly one place. Loops that answer one of them in two files are the ones
with contradictions.

1. **Who owns "done"?** Never the actor that did the work: a separate verifier, a machine check, or
   both. "The loop checks its own definition of done" means it can declare itself finished.
2. **Where does state live between ticks?** One file or table, named once, read first, written last.
   Two state files with two counters are two loops.
3. **Do human gates block or log?** Either is valid. One file saying block and another saying log is
   not, nor is log-and-continue without an asynchronous channel and a kill switch.

## Properties of the whole tick

- **Idempotent:** if a tick dies halfway, the next one finds a consistent world. A commit per tick
  and append-only records usually give this; half-written state files don't.
- **Bounded context:** what wake reads must not grow without a rule. Lines times ticks per day is
  the bill.
- **Visible stuckness:** the state file alone shows the same item running N ticks, no commits, or
  budget breaches, without reading transcripts.
- **Kill switch:** one documented action stops the next tick without editing the rules.
- **One cadence:** the interval in the scheduler and in the docs agree, and the docs say which one
  rules.
