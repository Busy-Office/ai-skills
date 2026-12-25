# Eval and mutants

Detail for the `audit-harness` skill. A gate that is green on broken code is worse than no gate: it
certifies the break. Test the harness itself by breaking things on purpose and checking that each
gate and each reviewer notices.

## Mutants for machine gates

For each gate (lint, types, unit, integration, verify skill, check-sync, the land step), plant one
deliberate break on a scratch branch or worktree and run the gate:

| gate | example mutant | must |
|---|---|---|
| unit tests | flip a comparison, drop a branch, return a constant | turn red on the test that owns it |
| integration | remove a migration, break a query's tenant filter | turn red |
| verify skill | revert the fix the skill proves (`verify-app`'s known-broken run) | report fail |
| security tests | remove an authorization check or a row policy | the refusal test turns red (`check-security`) |
| check-sync | hand-edit a vendored file; add a raw plugin link | fail |
| land step | a tip without a fresh suite pass or a pinned reviewer verdict | refuse |

A gate that stayed green is a finding: the test asserts the wrong thing, or nothing at all
(`rules#test-behavior-not-implementation`). Fix the gate, rerun the mutant, then
discard the mutant.

## Planted bugs for reviewers

Give a reviewer (`review`) a diff with one known defect per lens (a missing permission check, a
duplicate helper, a rule changed without its design) among real changes, without saying so. Count
what each lens found. A lens that misses its planted defect twice gets a sharper brief or a
different reviewer.

## Keep it repeatable

- Mutants live as patches or scripts beside the gate's own tests, run on demand or on a schedule,
  never on the main branch.
- Record each run: the gate, the mutant, caught or missed, and the date. A gauntlet's rounds file is
  the pattern.
- Run them again after any change to a gate, a reviewer brief or the harness's budgets.
