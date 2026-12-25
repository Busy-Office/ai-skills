# The cuts

Each cut names what it removes from the preamble, what it costs to make and what it risks. Prescribe
only cuts whose saving you can number, and no more than the reader will make: three kept beat nine
listed.

**Order: cut what is dead, then what lives elsewhere, then what is only sometimes needed.** Touch
what the loop truly uses every tick only after those.

## 1. Archive the finished

**Removes:** done queue items, resolved log entries, closed gates.
**Saving:** exactly the done share of the file; the collector counts it.
**Cost:** one rule in the loop's record step and one move.
**Risk:** none, if the archive stays in the repo and the file points to it.

```
When BACKLOG.md passes 500 lines, move every done item older than 30 days to
docs/archive/BACKLOG-<year>-<quarter>.md and leave a one-line pointer.
```

A file that gains a line per tick and never archives costs more to read every tick while staying
equally useful. It is the clearest waste and the easiest fix.

## 2. Read the tail of a status log

**Removes:** all but the recent entries of a chronological record, usually 80–95% of it.
**Cost:** one rules line ("read the last 30 lines of the status log").
**Risk:** a rule that needs the whole history quietly changes meaning. If any rule greps the whole
file for a sentinel, move that sentinel to a small separate state file first.

## 3. Split state from history

**Removes:** the history from every tick, when one file holds both where the loop is now and
everything it has done.
**Cost:** two files instead of one, and a rules edit.
**Bonus:** a small resume file shows the loop's position at a glance.

## 4. Turn a duplicate into a pointer

**Removes:** copies of one rule kept in several loaded files, and their drift.
**Cost:** one edit per copy. Keep the copy in the file loaded at start; the others become a one-line
pointer. `loop-audit#doctor` finds the duplicates.

## 5. Load the map on demand

**Removes:** a design graph, architecture map or decision index read every tick but used in a
minority of ticks.
**Cost:** a rules change ("when the task touches a decision, read the map") and the judgment of
when.
**Risk:** the real one here. A map loaded every tick often stops the actor re-deriving the codebase.
Prescribe it only with `toolCallsPerEdit` beside it, and say what you expect that number to do.

**It is safe only when something else answers the map's questions:** a built index the actor can
query. Check, in order:

1. **The index is built.** The collector reports `queryTool.built`. A rule saying "query before you
   grep" that points at an index nobody built is worse than none: the actor greps anyway, the map
   stays, and the project pays twice while believing it saves.
2. **A trigger rebuilds it** (a post-merge hook, a step in the tick), and you know where staleness
   would show.
3. **The rule names the query, not the tool:** "run `<index> query "<question>"` before reading more
   than three files", not "we use a knowledge graph".

Build the index, prove a query answers a real question, then cut the map, and re-measure
`toolCallsPerEdit` in the next window. A map can be over half of a heavy preamble, so the prize is
often the largest cut available, and it stays unavailable until the index exists.

## 6. Summarize what is only skimmed

**Removes:** most of a long reference whose shape the actor needs, not its text.
**Cost:** a generated summary that must be regenerated when the source changes; a new way to be out
of date. Prescribe last, and only with a regeneration trigger.

## What not to cut

- **The definition of done.** Small, and it is what stops rework.
- **The intent.** The loop re-plans from it when the queue runs dry.
- **Anything whose absence becomes re-derivation.** Saving 20k at start and spending 40k searching
  is a loss; `toolCallsPerEdit` shows it.

## Stating a saving

Always per tick and across the window: "archiving the backlog saves ~34k a tick, ~1.8M over 54
ticks" is a decision. "Reduces context bloat" is not. A cut never saves more than its file weighs.
