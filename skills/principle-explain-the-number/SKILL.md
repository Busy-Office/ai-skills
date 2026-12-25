---
name: principle-explain-the-number
description: "Apply before trusting, reporting or acting on a measured number (\"30% faster\", a timing, cost, token count, eval score or test count): name what limits it, check the work ran, repeat it at real size, rule out that it measures something else. Not for proving a change works (principle-prove-it-works)."
disable-model-invocation: true
---

# Explain the number

**Apply when** a measured number is about to steer a decision or reach a reader.

**The rule.** Write the claim as you would ship it ("export is 30% faster at p50 on 60k rows"). Then
test that sentence:

| check | passes when |
|---|---|
| **What limits it?** | you name the resource that bounds it (a core, a lock, the disk, the network, a rate limit, the load generator) from a profile or counters taken during the run, and can say why it is not twice as good |
| **Did the work happen?** | the requests arrived, the rows were written, the output is correct; errors and timeouts are counted. Caches, lazy code, skipped tests and fast refusals all produce good numbers |
| **Does it repeat?** | at least five runs per side, alternated, reported as median and range. A gap inside the spread is no difference. One run is a ballpark and is labeled one |
| **Real size and setup?** | realistic data and concurrency; every side set up as it runs for real (release build, same versions, same cache state) |
| **Does it measure what you think?** | the arithmetic holds: removing 10% of the work saves at most 10%; a rate above disk or network bandwidth means a cache or a no-op; a test count is not coverage; an eval gap holds across trials that all did the task |

Report the number with its run count, spread and limiter. A check missing → the verdict is
inconclusive; name the gap. Whether a claim is true at all is
`principle-prove-it-works`.

**Why.** A number looks equally precise whether it measured the work, a cache, an error path or
noise. The limiter and the repeats give it meaning.

**The sign you skipped it.** A number with no run count, spread or limiter; a saving larger than the
time the changed part took; "all tests pass" from a run that skipped half; an eval win from one
trial.
