---
name: principle-make-operations-idempotent
description: "Apply when designing a command, handler, job, migration or loop step that may be retried, replayed or interrupted: running it twice, or resuming it halfway, must end in the same state as one clean run. Not for read-only queries."
disable-model-invocation: true
---

# Make operations idempotent

**Apply when** an operation can run more than once: a retried request, a redelivered event, a job
restarted after a crash, a migration run again, a scheduled step that fires twice.

**The rule.**

- **Same input, same end state.** A second run finds the work done and does nothing, or converges
  on the same result. It never doubles a record, a charge or a message.
- **Key the effect, not the attempt:** an idempotency key, a natural unique key, or a stored "done"
  marker, checked in the same transaction as the write.
- **Interrupted halfway means resumable.** Every step is safe to repeat, or the whole operation is
  one transaction.
- **Prove it:** run it twice; kill it halfway and rerun. The state matches one clean run.

**Why.** Retries, redelivery and restarts are normal. An operation right only once breaks on the
first timeout.

**The sign you skipped it.** "This only ever runs once"; a duplicate after a retry; a clean-up
script for half-finished runs.
