---
name: check-tooling
description: "Use to design or audit a repository's agent harness: the commands, checks, isolation, verification and rules agents work through. One entry point over verify-app, containers, orchestrate, correct and the sync tool; each gate proved to catch a planted bug. Not for one feature's tests (feature playbook)."
disable-model-invocation: true
---

# Check tooling

**Agents are as good as the harness they work in.** The harness is what an agent can run, check and
read: the repository's commands, its gates, its isolated copies, its proof against the real app and
its rules. Design it so the right move is the easy one, and prove every gate catches a real failure.

| part | what it covers | read |
|---|---|---|
| tool levers | repository commands an agent can use well: composable, JSON out, rich help, dry runs, bounded output, errors naming the next command | [references/tool-levers.md](references/tool-levers.md) |
| gate budgets | a fast targeted tier for workers and a bounded full tier before landing, split before they rot | [references/gate-budgets.md](references/gate-budgets.md) |
| eval and mutants | planted bugs and broken variants that every gate and reviewer must catch | [references/eval-and-mutants.md](references/eval-and-mutants.md) |
| cost | what runs cost and shipped (tokens per commit, work redone, model fit) and what every session loads at start, from `scripts/runs.mjs` and `scripts/weight.mjs` | [references/cost.md](references/cost.md) |

## Audit or design, in this order

1. **Inventory.** List the commands agents run (scripts, task runners, package scripts), the gates
   (pre-commit, CI, the land step), the rules files they load, and how a worker gets its own copy.
   **Done when:** each has its path and its exact command.
2. **Commands** against [tool levers](references/tool-levers.md): one row per command, each lever
   met or missing. **Done when:** every command has its row.
3. **Gates** against [gate budgets](references/gate-budgets.md): time each tier, three runs, the
   median (`rules#explain-the-number`). **Done when:** both tiers have a measured time
   against their budget.
4. **Isolation.** Parallel workers get their own worktree, database, port and temp folder
   (`run-containers`' per-worker twin, `rules#separate-before-serializing`); runs are
   staffed and capped through `run-agents`. Flag each shared wiring or shared test setup file that
   most recent slices edited: it blocks parallel builders until split per module
   (`run-agents#parallel-sizing`). **Done when:** two workers run side by side without
   touching each other's state (Ran), and each such file is listed with its split.
5. **Proof on the real app.** A verify skill starts the app, drives it and reads the result, with a
   daily drift check (`verify-app`). **Done when:** its known-good run passes and its known-broken
   run fails.
6. **Rules that hold.** A repeated mistake becomes a check proved red first (`fix-for-good`); a
   repository without the plugin gets pinned rules and a standalone gate from `scripts/sync.mjs`
   (`sync`, then `node .agents/vendor/check-sync.mjs` in its gate). **Done when:** the rule table
   names an enforcer for each rule, and check-sync passes.
7. **Prove the harness** with [eval and mutants](references/eval-and-mutants.md): plant one bug per
   gate and per reviewer lens; each must turn red. **Done when:** every gate and lens caught its
   mutant, or the miss is a finding.

## Hard stops

- A gate that stayed green on its planted bug: it guards nothing until fixed.
- A full tier over budget with no split planned: it is already turning into a bottleneck.
- Workers sharing one database, port or checkout.
- A destructive command with no dry run or confirmation.

**Reply:** the inventory; a table of commands and levers; both gate tiers with measured times and
budgets; isolation and verify results (Ran); the mutants and what caught each; the hard stops hit;
and up to five changes, each with its exact edit.
