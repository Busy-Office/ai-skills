---
name: queue-and-intent
description: "Use when a project's purpose, vision or objectives need sharpening or a loop needs a north star (intent), or when someone asks what to work on next, wants the backlog or roadmap re-ranked, or a loop keeps picking work it cannot finish (queue). Not for one task's goal (in-your-own-words)."
disable-model-invocation: true
---

# Queue and intent

**What the work is for, then what to do next.** Pick the mode, read its file, and follow it. Run it
as `/busy-office:queue-and-intent <mode>`, or name it as `queue-and-intent#<mode>`.

| mode | use when | read |
|---|---|---|
| `intent` | a project's intent, purpose, vision, objectives or key focus needs sharpening or review, the goals feel vague, or a loop needs a north star | [intent/MODE.md](intent/MODE.md) |
| `queue` | what to work on next, a backlog or roadmap re-ranked, priorities feel wrong, or a loop keeps picking up work it cannot finish | [queue/MODE.md](queue/MODE.md) |

The queue ranks against the intent: intent first when the purpose is vague, and run `queue` again
after the intent changes. Each mode's collector, references, evals and fixtures sit in its folder
(`intent/scripts/intent.mjs`, `queue/scripts/queue.mjs`).

**Reply:** as the chosen mode's file says.
