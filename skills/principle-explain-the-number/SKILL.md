---
name: principle-explain-the-number
description: "Apply before you trust, report or act on a number you measured — a timing, a cost, a token count, a throughput, an eval score, a test count: name what limits it, check the work really ran, repeat it, use the real data size, and rule out that it measures something else."
---

# Explain the number

**Apply when** a measured number is about to steer a decision or reach a reader: a speedup or a
regression, a cost or token count, a throughput, an eval score, a count of tests passed.

**The rule.** Write the claim in the words you would ship ("export is 30% faster at p50 on 60k
rows"), then test that sentence:

- **What limits it?** Name the resource or path that bounds it — a core, a lock, the disk, the
  network, a rate limit, the load generator — from a profile or counters taken during a run, not
  from reading the code. If you cannot say why it is not twice as good, you do not know what you
  measured.
- **Did the work run?** The request arrived, the rows were written, the result was used. Count
  errors and timeouts; check outputs are correct, not only present. Lazy code, cached results,
  skipped tests and fast rejections all make good numbers.
- **Does it repeat?** At least five runs a side, alternating, reported as median and range. A gap
  inside the run-to-run spread is no difference. One run is a ballpark and says so.
- **Is it the real size and setup?** Realistic data and concurrency; every side tuned the way it
  runs for real (release build, same versions, same cache state). An untuned side compares
  settings, not options.
- **Does it measure what you think?** Do the arithmetic: removing a piece that takes 10% of the run
  saves at most about 10%; a rate past disk or network bandwidth measured a cache or a no-op. A test
  count counts tests, not behaviour covered. An eval score holds only if every trial did the task
  and the gap holds across trials.
- **Keep the evidence with the number:** run count, spread, limiter. Missing one → the verdict is
  inconclusive, and you name the gap.

**Why.** A number looks equally precise whether it measured the work, a cache, an error path or
noise. The limiter and the repeated runs are what make it mean something.

**The sign you skipped it.** A number with no run count, spread or limiter; a saving larger than
the time the changed piece took; "all tests pass" from a run that skipped half; an eval win from
one trial.

Distinct from `principle-prove-it-works`, which grades whether a claim is real; this checks what a
real number means.
