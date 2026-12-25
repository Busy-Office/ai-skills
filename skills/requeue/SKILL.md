---
name: requeue
description: "Use when someone asks what to work on next, wants a backlog or roadmap re-ranked, says priorities feel wrong, or a loop keeps picking up work it cannot finish. Ranks the queue against written intent, splits lanes, sharpens the top. Not for writing the intent (sharpen-intent)."
disable-model-invocation: true
---

# Requeue

Review the queue a loop or team works from (backlog, roadmap, todo list, milestones) so the next
item picked up is the right one. A loop that looks broken is often fed items that were never tasks:
no acceptance test, a decision hidden inside, or the same item in two files with opposite statuses.
Fix the input, not the model.

You propose; you do not edit. Follow `principle-write-nothing-unasked`, and touch the queue file
only when asked to apply (step 7). Rank against the written purpose. If there is no intent
document, say so in the first line, rank on unblocking and readiness only, and call the ranking
unanchored.

## Steps

1. **Collect.** Run `node <skill-dir>/scripts/queue.mjs <repo-path> > <scratchpad>/queue.json` and
   read all of it: each open item with `file:line` and section, whether it states an acceptance
   test, blocked and human-only markers, first-seen date, duplicates, contradictions between files,
   and the intent documents found. If there is no queue file, say so in three lines and stop; do not
   invent a backlog.
   **Done when:** you know the item count and the intent document, or that none exists.
2. **Clean before ranking** (`references/ranking.md`, Hygiene). One item listed twice gets two
   ranks, so merge duplicates first. Settle a contradiction from the repository (the commit, the
   code, the test), never from whichever file changed last, and say which evidence decided it.
   **Done when:** every duplicate, contradiction, ghost and stale item is a hygiene row.
3. **Rank** by the five factors in strict order: unblocks, then intent, then readiness, then decay,
   then cost (`references/ranking.md`). Give each item one line naming the factor that decided it,
   and the losing factor when two disagreed. An item that traces to no sentence of intent is a
   deletion candidate, not a low rank.
   **Done when:** each ranked item has its reason.
4. **Assign lanes**: loop, subloop, gauntlet, human, blocked (`references/ranking.md`). Human and
   blocked items leave the loop's queue with an exact ask or a named blocker.
   **Done when:** every item has a lane.
5. **Sharpen the top** (`references/sharpening.md`). Rewrite the vague items the next few runs will
   pick up as object, test and bound. If no test can be written, choose one: a question for a
   person, a bounded spike, or deletion. Never hand the loop an item it cannot test.
   **Done when:** the top items are tasks or have left the loop's lane.
6. **Write the proposal** (`references/report-template.md`) and a terminal summary of 8 lines or
   fewer.
   **Done when:** the footer counts the items considered.
7. **Apply only when asked.** Write the accepted order into the file the loop reads, in one commit,
   keeping the sharpened wording and the file's format. A deletion is its own decision: a separate
   landing (its own batch), never with a reorder.
   **Done when:** the batch holds the reorder alone.

## Judgment calls

- **Unblocking beats value.** A small item three others wait on ships more than the biggest item.
- **Readiness caps rank.** An unready item cannot be rank 1. Sharpen it, then rank it.
- **Old is not dead.** State the age and let the reader judge. Propose deletion only when nothing
  waits on the item and it traces to no intent.
- **The file the loop reads is the real queue.** When two files disagree, that one wins and the
  other becomes a pointer.
- **Don't rank a person's work.** A human item gets a lane and an exact ask, not a position in a
  queue nobody works.
- **"The order is right" is a valid result.** Say it plainly rather than reorder to look useful.

Where requeue sits beside the other loop skills: `busy-office-mode`'s `references/loop-family.md`.
`scripts/queue.mjs --self-test` checks the collector.

**Reply:** `references/report-template.md`, exactly: a lead of 50 words or fewer, queue health, the
ranked order with reasons and lanes, what leaves the loop's queue, the sharpened rewrites, hygiene
rows, do-next (5 or fewer), and the footer receipt.
