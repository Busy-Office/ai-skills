---
name: prioritize
description: "Use when a project's purpose, vision or objectives need sharpening or a loop needs a north star (purpose), or when someone asks what to work on next, wants the backlog or roadmap re-ranked, or a loop keeps picking work it cannot finish (next). Not for one task's goal (in-your-own-words)."
disable-model-invocation: true
---

# Prioritize

**What the work is for, then what to do next.** Pick the mode, read its file, and follow it. Run it
as `/busy-office:prioritize <mode>`, or name it as `prioritize#<mode>`.

| mode | use when | read |
|---|---|---|
| `purpose` | a project's intent, purpose, vision, objectives or key focus needs sharpening or review, the goals feel vague, or a loop needs a north star | [purpose/MODE.md](purpose/MODE.md) |
| `next` | what to work on next, a backlog or roadmap re-ranked, priorities feel wrong, or a loop keeps picking up work it cannot finish | [next/MODE.md](next/MODE.md) |

`next` ranks the queue against the purpose: `purpose` first when it is vague, and run `next` again
after the purpose changes. Each mode's collector, references, evals and fixtures sit in its folder
(`purpose/scripts/intent.mjs`, `next/scripts/queue.mjs`).

**Reply:** as the chosen mode's file says.
