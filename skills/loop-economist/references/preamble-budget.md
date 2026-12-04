# Reading the weight

## Three numbers, always together

1. **Per tick:** what the preamble costs before any work starts.
2. **Across the window:** per tick × ticks. This is the number that decides whether anyone acts.
3. **Projected:** the per-tick cost in 90 days at the current growth rate. Growth is the reason to
   act now.

Token figures are estimates from character counts (about 4 characters per token for markdown), not a
bill; say so beside the headline. If `runs.mjs` covered the same window, also state the preamble as
a share of measured billable spend: a real number, and more persuasive.

## Bands

Per tick, for a loop that runs alone:

| preamble | reading |
|---|---|
| under 10k | lean; nothing to do |
| 10–30k | normal for a project with rules, a queue and a map |
| 30–80k | heavy; usually one file does it. Name the file |
| over 80k | the preamble is the main expense; on short ticks it exceeds the work |

The bands orient; the **share** decides. Above about 0.25 of measured spend, the loop pays more to
prepare than re-reading the code would cost, and the cuts pay back in days.

## When one class dominates

| class | means |
|---|---|
| **queue** | the loop reads its whole backlog to pick one item: archive, or read the top section |
| **record** | history is re-read as if it were state: split the resume from the log |
| **map** | a design graph or architecture doc loads every tick: check how often it is used before cutting |
| **rules** | rare; usually duplication, not size: look for one rule in several files |
| **playbook** | a handbook read every tick: almost always on-demand material |

## Growth is the finding

A file that grows every tick charges its growth to every later run. Report net lines added in the
window and the commits that added them ("+166 lines in 84 commits" is a loop paying more to read its
own log each tick). The projection is a crude extrapolation, not a forecast: it argues for a
threshold rule.

## Honesty

- Label every estimated token figure as an estimate.
- A conditionally loaded file is not part of the preamble. Say which rows you could not prove load
  every tick instead of counting them silently.
- The collector infers "read at start" from rules naming a file beside a read verb. A driver that
  reads a file the rules never name is invisible to it: say so in the receipt.
- Name the driver path you modeled. If the records show ticks on another driver, say so.
