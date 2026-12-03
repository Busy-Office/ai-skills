---
name: principle-explain-the-number
description: "Apply before you trust, report or act on a measured number (a timing, cost, token count, throughput, eval score or test count): name what limits it, check the work ran, repeat it, use the real size, and rule out that it measures something else."
---

# Explain the number

**Apply when** a measured number is about to steer a decision or reach a reader.

**The rule.** Write the claim in the words you would ship ("export is 30% faster at p50 on 60k
rows"). Then test that sentence:

| check | passes when |
|---|---|
| **What limits it?** | you name the resource that bounds it (a core, a lock, the disk, the network, a rate limit, the load generator) from a profile or counters taken during a run, and can say why it is not twice as good |
| **Did the work run?** | the request arrived, the rows were written, the output is correct; errors and timeouts are counted. Caches, lazy code, skipped tests and fast rejections all make good numbers |
| **Does it repeat?** | five runs a side or more, alternating, reported as median and range. A gap inside the spread is no difference; one run is a ballpark and says so |
| **Real size and setup?** | realistic data and concurrency; every side tuned as it runs for real (release build, same versions, same cache state) |
| **Does it measure what you think?** | the arithmetic holds: removing 10% of the run saves at most 10%; a rate past disk or network bandwidth is a cache or a no-op; a test count is not coverage; an eval gap holds across trials that all did the task |

Keep the evidence with the number: run count, spread, limiter. One missing → the verdict is
inconclusive and you name the gap. Whether a claim is real at all is `principle-prove-it-works`.

**Why.** A number looks equally precise whether it measured the work, a cache, an error path or
noise. The limiter and the repeats make it mean something.

**The sign you skipped it.** A number with no run count, spread or limiter; a saving larger than
the time the changed piece took; "all tests pass" from a run that skipped half; an eval win from
one trial.
