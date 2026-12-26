# Parallel sizing: how many builders, and when

Part of the `run-agents` skill, read before a wave of builders. `run-agents#brief` staffs and briefs
each worker; this page sets how many run at once and what must be settled before they start.

## Who is permanent

| role | lifetime |
|---|---|
| coordinator, keeper of specs and rules, final sealed reviewer | permanent: the job needs memory across slices |
| extra builders, first-pass reviewers | one-shot: one slice each, deleted when it lands or stops |

A one-shot worker's memory is its commit and its handoff. Work that needs more than that is a
permanent role or a badly cut slice.

## How many

    parallel_builders = min(ready_independent_slices,
                            review_lanes * (build_time / review_time),
                            test_lanes, shared_file_lanes, quota_lanes, host_load_lanes)

Round down; below 1, run one. Each term is a count you can state now: `shared_file_lanes` is the
most slices whose file maps do not overlap, `quota_lanes` the workers the model plan carries without
a warning, `host_load_lanes` the workers the machine holds under its load ceiling. Use the median
build and review times of recent slices; none yet → 1. The result never exceeds
`rules#guard-the-machine`, which counts reviewers too. Name the smallest term in the plan: raising
any other one changes nothing.

## Step up, step down

1. **0 extra.** One builder, one review, then the next slice.
2. **Overlap.** Build slice N+1 while N is in review.
3. **2 parallel builders,** on slices with separate file maps.
4. **3 or more,** only after a clean slice at step 3 cut cycle time by 30% or more, with 0 merge
   clashes and 0 quota warnings in 24 hours, and the machine limit allows it.

Any red signal (a merge clash, a quota warning, load over the ceiling, reviews waiting, a flaky shared
test) → drop one step at once, and climb again only on a new clean slice.

## Before launch: the ownership map

List the files each slice will write, one owner per file. A file in two lists → recut the slices or
run them in turn. No parallel worker touches these:

- shared wiring (route tables, registries, dependency setup), lockfiles and manifests;
- generated docs and generated code;
- the shared test harness, its fixtures and setup files.

Split such a file per module first, as its own slice, or have the coordinator make that edit once, at
landing. Copy the list into every brief's Do not touch.

## Reviews keep pace

Pair each extra builder with a one-shot first-pass reviewer on another model family
(`rules#fresh-reviewer`). Only slices that pass it reach the permanent or sealed reviewer. Two slices
waiting there → stop launching builders.

## Test lanes

- Every brief names its own database and port; no two match (`rules#separate-before-serializing`).
- State the most test runs allowed at once and the load ceiling; a worker reads the load before a run
  and waits when it is over.
- Before a run, check for a lock held outside the wave (another session, a scheduled job, a migration)
  on the database, port or test service. Held → wait or report `BLOCKED`; never clear it.
