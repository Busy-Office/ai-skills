---
name: loop-audit
description: "Use when someone asks about their scheduled autonomous loop (cron, /loop, a routine, a driver script) or agent crew: how it works or why it is stuck (doctor), what its runs cost and load (economist), or a map of the loop and its agents (atlas). Not for one run's multi-agent shape (orchestrate)."
disable-model-invocation: true
---

# Loop audit

**Three questions about one loop, one mode each.** Pick the mode, read its file, and follow it. Run
it as `/busy-office:loop-audit <mode>`, or name it as `loop-audit#<mode>`.

| mode | use when | read |
|---|---|---|
| `doctor` | how the loop works, a review or score, making it safer or setting it up, or it is stuck, drifting, doing busywork or will not stop | [doctor/MODE.md](doctor/MODE.md) |
| `economist` | what the loop or its agents cost in tokens, whether it is worth running, why it redoes work, whether past runs used the right model, what sessions load first | [economist/MODE.md](economist/MODE.md) |
| `atlas` | to see, map or diagram the loop or pipeline end to end, or an overview of the crew: each agent, what it is good at, when to summon it | [atlas/MODE.md](atlas/MODE.md) |

The hand-offs between the modes, and to `queue-and-intent` and `orchestrate`, live in one map:
[busy-office-mode's loop-family.md](../busy-office-mode/references/loop-family.md).

Each mode's collector, references, evals and fixtures sit in its folder (`doctor/scripts/`,
`economist/scripts/`, `atlas/scripts/`). Every mode audits someone else's loop: write nothing into
it unless asked (`principles-output#write-nothing-unasked`).

**Reply:** as the chosen mode's file says.
