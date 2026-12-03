---
name: requeue
description: "Use when someone asks what to work on next, wants a backlog or roadmap re-ranked, says the priorities are wrong, or a loop's problem is its input. Ranks the queue against intent, splits it into lanes, sharpens the top."
---

# Requeue

Use it to review and reorder the queue a loop or team works from (backlog, roadmap, todo,
milestones) so the next item picked up is the right one. Most loops that look broken are fed items
that were never tasks: no acceptance test, a decision buried inside, or one item twice in two files
with opposite statuses. No model fixes that; requeue fixes the input.

Follow `principle-write-nothing-unasked`. Propose; never reorder someone's queue file unasked.
Rank against a written purpose: no intent document → say so in the first line, rank on unblocking
and readiness only, and say the ranking is unanchored. The receipt also counts the items
considered.

## Steps

1. **Collect.** Run `node <skill-dir>/scripts/queue.mjs <repo-path> > <scratchpad>/queue.json` and
   read all of it: every open item with `file:line` and section; whether it states an acceptance
   test or is worded only as judgement; blocked and human-only markers; first-seen date; plus
   duplicates, contradictions between files, and the intent documents. No queue file → say so in
   three lines and stop; inventing a backlog is not the ask.
2. **Clean before ranking** (`references/ranking.md`, Hygiene): duplicates, contradictions, ghosts,
   stale items. A list holding one item twice gives one piece of work two ranks. Settle a
   contradiction from the repository (the commit, the code, the test), not from whichever file was
   edited last.
3. **Rank** by five factors in strict precedence: unblocks › intent › readiness › decay › cost
   (`references/ranking.md`). One line of reason per item, naming the deciding factor, and the
   loser when two factors disagreed. An item that traces to no sentence of intent is a deletion
   candidate, not a low rank.
4. **Split the lanes** as `references/ranking.md` defines them: loop, subloop, gauntlet, human,
   blocked.
5. **Sharpen the top** (`references/sharpening.md`): rewrite the top vague items, enough for the
   next few ticks, into object · test · bound. Where no test can be written, choose honestly between
   a question for a person, a bounded spike, and deletion. Never pass an untestable item to the
   loop.
6. **Write the proposal** (`references/report-template.md`), then a terminal summary of 8 lines or
   fewer.
7. **When asked to apply,** write the accepted order into the file the loop reads, in one commit.
   Keep the items' sharpened wording and the file's format. Never delete an item in the same commit
   as a reorder: a deletion is its own decision and its own diff.

## Judgement calls

- **Unblocking beats value.** A small thing three items wait on ships more work this week than the
  biggest item on the list.
- **Readiness is a cap, not a factor.** An unready item cannot sit at rank 1: sharpen it, then rank
  it. Feeding it up the queue anyway burns a run discovering the item was a wish.
- **Old is not the same as dead.** Say the age; let the reader decide. Propose deletion only when
  nothing waits on it and it traces to no intent.
- **The queue the loop reads is the real one.** When two files disagree, the file the driver loads
  wins, and the other becomes a pointer.
- **Don't rank what a person must do.** A human item gets a lane and an exact ask, not a position
  in a queue nobody works.
- **Say when the order barely changes.** "The current order is right; two items need sharpening" is
  a good outcome.

## Files

- `scripts/queue.mjs`: the item and attribute collector; `--self-test`.
- `references/ranking.md`: the five factors, the lanes, the hygiene classes.
- `references/sharpening.md`: object · test · bound, and the three honest outcomes when no test can
  be written.
- `references/report-template.md`: the proposal.
- `evals/`: the prompts, and `gauntlet/BAR.md`, the bar a blind critic grades the proposals
  against.

Hand-offs: `busy-office-mode`'s `references/loop-family.md`.

**Reply:** `references/report-template.md`, exactly: 50 words or fewer, queue health, the proposed
order with reasons and lanes, what leaves the loop's queue, the sharpened rewrites, hygiene rows,
do-next (5 or fewer), and the footer receipt.
