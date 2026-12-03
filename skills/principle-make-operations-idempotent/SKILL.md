---
name: principle-make-operations-idempotent
description: "Apply when designing a command, a handler, a migration or a loop step that can be retried, replayed or interrupted: running it twice, or resuming it halfway, ends in the same state as running it once."
---

# Make operations idempotent

**Apply when** an operation can run more than once: a retried request, a redelivered event, a job
restarted after a crash, a migration re-run, a loop tick that wakes twice.

**The rule.**

- **Same input, same end state.** A second run finds the work done and does nothing, or converges
  to the same result. It never doubles a record, a payment or a message.
- **Key the effect, not the attempt:** an idempotency key, a natural unique key or a stored
  "already done" marker, checked in the same transaction as the write.
- **Interrupted halfway → resumable.** Each step is safe to repeat, or the whole operation is one
  transaction.
- **Test it:** run it twice, and kill it halfway and run it again; the state matches one clean run.

**Why.** Retries, redelivery and restarts are normal, not rare. An operation that is only correct
once is wrong on the first network timeout.

**The sign you skipped it.** "It only runs once"; a duplicate after a retry; a clean-up script for
half-finished runs.
