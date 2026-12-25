# Sharpening

An item is a task when someone who never saw the conversation can start it and knows when to stop.
It needs all three parts:

1. **Object.** What changes, by name: a file, a route, a table, a screen.
2. **Test.** What you observe when it is done: a command, a status code, a number with a unit, a
   rendered state.
3. **Bound.** What it must not touch, or how far it goes.

## Examples

| before | after |
|---|---|
| improve the dashboard | First paint on `/dashboard` under 1.5 s on a cold load (Lighthouse, throttled 4G); data API unchanged |
| clean up the parser | Remove the three unused `legacy*` branches in `parser.ts`; every existing parser test stays green |
| review error handling | Every route in `api/` returns a typed error body on 4xx and 5xx; add tests for the two that return HTML today |
| make it faster | p95 of `GET /search` from 640 ms to under 200 ms on the existing benchmark; no schema change |

Swap the judgment verb ("improve", "clean up") for the observation that would make you say it.

## When no test can be written

That is the finding. Pick one of three:

- **A question for a person.** One question with its options. The item goes to the `human` lane and
  out of the loop's queue.
- **A spike.** A bounded investigation with its own exit, for example: "Find out in one run whether
  X is feasible; output a note naming the approach and its cost; no production code." Its test is
  that the note exists and answers the question.
- **Delete it.** Nobody can say what done looks like and nothing waits on it.

Never pass an untestable item to the loop with a bigger model attached. That is the most expensive
way to learn it was never a task.

## How many to sharpen

Only the top of the proposed order, enough for the next few runs. List the rest as needing it. The
loop reads only the top of the queue, and forty rewrites are forty guesses.
