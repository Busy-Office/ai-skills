---
name: principle-stop-on-a-rule
description: "Apply when work runs in rounds or retries (fix-and-review, a goal run, \"keep going until it passes\"): write the gate and budget first, record each round in three lines, stop at done, plateau, budget, scope growth or an unrunnable check. Not for a finding that keeps returning (principle-attack-the-premise)."
disable-model-invocation: true
---

# Stop on a rule

**Apply when** work repeats: review-and-fix rounds, retries of a failing item, a goal run, a loop's
try-verify-adjust.

**The rule.** Before round 1, write down where the user can see it:

- the **gate:** the exact commands that make the work green, and who reviews it;
- the **budget:** rounds per batch (3 if nobody set one), and for the whole run a cap on agents
  spawned and on wall-clock minutes, counted from a start time printed by `date`.

Each round: try, verify (run the gate and grade each claim, `principle-prove-it-works`), judge (a
`principle-fresh-reviewer` lists should-fix and nice-to-have findings), decide. Count the agents,
run `date` again, and stop at the **first** of:

| stop | when | then |
|---|---|---|
| **done** | gate green, no should-fix findings, every claim Ran or Read | report done, with the evidence |
| **plateau** | two rounds in a row fixed nothing new, or a fixed finding came back after `principle-attack-the-premise` tested the belief behind it | report what is stuck and the approaches tried |
| **budget** | a cap set before round 1 is reached | report what is open and what one more round would cost |
| **scope growth** | the work needs more than was asked: a new part, a new dependency, wider access | ask the user before building it |
| **cannot verify** | a check cannot run at all: a missing tool, a service down, a crashed run (`principle-guard-the-machine`) | ask the user |

If no stop holds, go again with a different approach, not just different wording. A cheap second
opinion before **done** (`jev`, if installed) advises; the stop rules decide.

**The round record.** Three lines per round, kept with the work (commit body, batch notes or reply).
The last record is the report. For several batches, one row each (decision, the stop that held,
budget used of cap, evidence), then each batch's records.

```
Round 2 — tried: <the change, one line>
Evidence: gate green (Ran: <command>), 1 should-fix left (Read: <note>), <claim> Inferred
Decision: go again — fix <finding> | stop: done | stop: plateau | stop: budget | ask: scope growth (<what>) | cannot verify: <what>
```

**Why.** Without a written stop, one more round always looks cheap. The bill shows up afterwards.

**The sign you skipped it.** Round five of the same fix; a budget stated after it was spent; "almost
there" twice; no record of what each round tried.
