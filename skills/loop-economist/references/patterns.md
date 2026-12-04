# Patterns

Prescribe only what closes a finding you wrote, and give each its cost. Three habits kept beat twelve
listed.

## Verifier seam

**When:** `reworkRate` above 0.25 and no separate verify step. This is the commonest costly gap.

**Shape:** the acceptance test is written into the item before the build. A context that did not
write the code runs it (`principle-fresh-reviewer`) and reports pass or fail with the real output.
Only a pass reaches the commit.

**The gate blocks the commit, never the loop.** A red gate sends the item back to the queue with the
failure text, and the next tick takes other work. A loop that waits on a check has become a queue of
one, and a gate people wait on gets switched off.

**Two tiers**, because a suite worth having is too slow to run on every commit:

| tier | runs | budget | blocks |
|---|---|---|---|
| **commit gate** | tests naming the changed modules, plus the touched workspace's own suite and lint; if it has none, the tests nearest the change. The root suite is the coordinator's, once per batch | a few minutes | the commit |
| **deep tier** | end-to-end, cross-workspace, build | none, since nothing waits on it; it must pass before the next release | a release |

1. **Select, do not schedule.** Run what the change touches and report it as a fraction ("14 of
   518"). A change that maps to no test is a coverage finding, not a reason to run everything.
2. **On a budget breach, degrade, do not hang.** Run the cheaper tier, record what was skipped, and
   push it to the next deep-tier batch.
3. **Pin the one-way doors.** Checks guarding money, deletion, migrations or auth always run.
4. **Mirror the CI that exists.** Adopt its fast/slow split instead of a rival definition of green;
   when two definitions disagree, people believe neither.

**Cost:** one short extra context per item. Usually the cheapest prescription and the missing one.

**The agent:** `personas/verifier.md` is a template for the target's `.claude/agents/verifier.md`,
with four slots. It is not shipped ready-made: a verifier that does not know the project's check
command returns green without checking. If the command cannot be established, do not install it;
report the gap.

**Not included:** a ledger of which checks earn their place, so the tiering is judgment. Prescribe a
ledger (one row per gate run: duration, blocked time, tests selected of total, result, whether the
failure led to a fix) only when the gate has become the bottleneck: people skip it, or blocked
minutes per tick rise.

## Subloop: attempt, verify, adjust, bounded

**When:** a session thrashed, or a churn file has a rework commit. The task is real, but one pass
does not reach it.

**Shape:** inside the tick, for one item, at most **3 rounds** (`principle-stop-on-a-rule`):

```
attempt  — the smallest change that could pass the acceptance test
verify   — run the test; keep the actual failure text
adjust   — change the approach because of that failure, not the same call again
stop     — pass → commit
         — the same failure text two rounds running → record "not converging", requeue
         — round 3 reached → keep the best attempt as a draft, requeue
```

**Each round states what it changed about the approach.** A round that repeats the last call is the
thrash this replaces.

**Cost:** up to 3× one attempt, on the items that need it; it replaces unbounded retrying already
being paid for.

## Gauntlet: parallel attempts, one bar, one survivor

**When:** the item has more than one plausible approach and a wrong pick costs a rework commit, or a
subloop hit its round cap.

**Shape:** k = 2–3 candidates attempt the item **independently**, in separate contexts, each with a
diff and its evidence. A judge who wrote none of them scores all k against a **bar written to a file
before the candidates run**, and keeps at most one. "None clears the bar" is an allowed, recorded
verdict.

**Cost:** k× the attempt. Worth it only where a wrong choice costs more: schema, public interface,
migration, anything with downstream commits.

## Route the reading out

**When:** `toolCallsPerEdit` above 25, or Grep, Glob and Read dominate `topTools` on the strongest
model.

**Shape:** a search subagent returns files, line numbers and a one-line why, nothing else
(`principle-guard-the-context-window`). Or cache the answer as a map the loop reads instead of
re-deriving it.

**Cost:** near zero; it usually lowers the bill in the first tick.

### Using an index without spending the saving

If the project has a queryable code index, the sizes decide the habit. On one 2 MB graph: a query
cost ~1.5k tokens (~1.2k with a budget flag), reading one file it pointed at ~15k, loading the graph
file ~499k, and a rebuild 60–90k.

1. **Query to locate, then read only the lines it names.** Reading the whole files anyway wastes the
   query.
2. **Budget every query.** Only wide traversals get expensive.
3. **Match the traversal to the question:** breadth for "what touches X", a path for "how does A
   reach B", an explain for "what is X".
4. **Never load the index itself.** It is two orders of magnitude bigger than any answer.

A rebuild pays for itself after about five avoided file reads, and it runs on a trigger, not every
tick.

## Cache discipline

**When:** `cacheHitRate` below 0.6.

**Shape:** load the stable half of the tick (rules, definition of done, map) first, in a fixed
order, unchanged between ticks; put the variable half (item, state) last. A state file that grows and
is read at start defeats this: archive it at a threshold.

**Cost:** one ordering change in the driver.

## Budget per tick

**When:** no cap exists and `tokensPerSession` varies by more than about 3×.

**Shape:** a token or wall-clock ceiling per tick and per subagent. Hitting it records
`budget-exhausted` and returns the item to the queue; it is never a silent stop.

## Persona split

**When:** one context plans, builds, verifies and records.

**Shape:** Planner, Builder, Verifier, Integrator per `agent-fit.md`, with refusals written down.
Add the Verifier seam first and the rest only if the loop still does not converge. Four personas on
a project that needs one is its own waste.

## Escalate to the input, not to compute

**When:** thrash or rework concentrates on items with no acceptance test (`vagueItems`).

**Shape:** stop prescribing for the actor and hand off to `requeue` to re-rank and sharpen the top
items. A bigger model on an unstated target spends more to converge on nothing.
