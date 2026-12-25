# Gate budgets

Detail for the `harness` skill. A gate agents wait on is a cost paid on every change; a slow one
gets skipped. Two tiers, each with a budget written where agents read it.

| tier | who runs it | what | default budget |
|---|---|---|---|
| **targeted** | every worker, after each change | the tests, lint and types for the module touched | under 30 seconds |
| **full** | the coordinator, once per batch before landing, alone (`principles-control#guard-the-machine`) | the whole suite, the build, the integration and verify runs | under 5 minutes |

A repository may set its own numbers; the point is that both exist, are measured, and are held.

## Holding them

1. **Measure** each tier three times on a quiet machine and keep the median, with the commit and
   the machine (`principles-verify#explain-the-number`).
2. **Map targeted checks to modules,** so a worker can name the command for the files it touched
   (a script that takes paths, or one command per package).
3. **Split before it rots.** When the full tier passes its budget, split it by module or shard it
   across workers before adding anything else; a 5-minute suite left alone becomes a 20-minute
   bottleneck agents learn to avoid.
4. **Find the slow parts first:** the slowest tests, repeated setup, real network or sleeps, a
   database rebuilt per test. Fix the cause (`principles-verify#fix-root-causes`), never by
   dropping coverage.
5. **Record the trend** per batch (the tier, its time, the budget), so a creeping gate shows before
   it breaks the budget.

**A gate over budget** with no split planned is a harness hard stop.
