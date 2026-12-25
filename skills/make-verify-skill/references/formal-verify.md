# Formal models, opt in

Detail for `make-verify-skill`. A formal model checks every order of events a design allows; a
verify skill checks the one run it drives. Use a model only where a missed interleaving costs more
than writing it.

## When it earns its cost

Use it only for an invariant that is expensive to get wrong and hard to reach by running the app:

- **Concurrency:** two workers, retries or replays that can interleave (a queue consumer, a
  scheduler, a sync job).
- **Locking:** who holds what, for how long, and what happens when a holder dies.
- **Money:** amounts that must balance across every path (a posting, a refund, a transfer, a
  close).

Everything else: a test and the verify skill are enough (`principles-design#subtract-before-you-add`).

## Pick the smallest model that holds the invariant

| tool | fits | writes |
|---|---|---|
| a statechart (XState, SCXML or a table) | one entity's states and allowed moves | the states, events and guards; a test walks every edge |
| TLA+ with TLC | several actors interleaving, a lock or a protocol | the variables, the actions, the invariant; TLC explores every order up to a bound |

## Steps

1. **Write the invariant in one sentence** a reviewer can check: "the sum of all postings for a
   journal is zero", "at most one worker holds a lease".
2. **Model only what touches it:** the actors, the shared state and the actions that change it.
   Leave out the UI, storage details and everything the invariant does not read.
3. **Run the checker** with a small bound (two or three actors, a few steps) and keep its output.
   A counterexample is a finding: replay it as a failing test before any fix
   (`principles-verify#test-behavior-not-implementation`).
4. **Tie the model to the code:** each modelled action names the function that does it, and a
   change to that function re-runs the model in the same change.
5. **Keep it beside the verify skill,** with the exact command that runs it and its last result.

**Reply:** the invariant, the tool, the bound, the result (Ran) and any counterexample with the
test it became.
