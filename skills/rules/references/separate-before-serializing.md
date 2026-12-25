# Separate before serializing

**Apply when** two workers, agents or processes collide on one shared thing (a file, a branch, a
worktree, a database, a port, a cache, a temp folder) and the first idea is a lock, a queue or
"run them one at a time".

**The rule.**

- **Ask whether they need to share it at all.** Most collisions come from sharing by accident: one
  checkout for two agents, one test database for two suites, one fixed port, one scratch file.
- **Give each worker its own copy first:** a worktree or branch each, a database or schema each, a
  port picked per worker, a temp folder each (the `run-containers` skill's per-worker twin). Merge the
  results at one named point.
- **Serialize only what is truly one thing:** the main branch, a production record, an outside
  account, a rate-limited service. Then one owner holds it, and the lock or queue says who waits
  and for how long.
- **Prove it:** run the workers side by side twice; no run reads or writes another's copy.

**Why.** A lock on something that could have been split turns parallel work into a queue, hides
the real coupling, and adds a deadlock to debug. A separate copy costs disk and is gone after.

**The sign you skipped it.** A mutex around a test database; "agents must not run at the same
time"; a flaky suite that passes alone; two workers on one checkout taking turns.
