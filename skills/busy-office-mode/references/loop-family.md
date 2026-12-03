# The loop family

Three skills look at an autonomous engineering loop: the routine that wakes on a cadence, works
unattended and re-arms. Each answers one question and hands the rest on. This table is the one place
their hand-offs are written.

| question | skill | reads | hands off |
|---|---|---|---|
| Is the design sound, safe, and does it stop? | `loop-doctor` | the loop's documents | what the runs cost → `loop-economist`; unclear queue items → `requeue`; vague intent → `sharpen-intent`; the shape inside a tick → `graph-engineer`; cheap judgements → `jev` if installed |
| What do the runs cost, and is the right agent doing the work? | `loop-economist` | transcripts and commits | names the binding constraint: the design → `loop-doctor`; the actor → its own prescriptions, or `graph-engineer` when the fix is the run's shape; the input → `requeue`; the preamble → `wake-weight`; cheap work pointed at nothing → `sharpen-intent` |
| What does it look like, and who is on the crew? | `loop-atlas` | definitions and observed summons | only draws; its gaps and vacancies are input to `loop-doctor` and `loop-economist` |

`loop-doctor` and `loop-economist` see one loop from opposite sides. A loop can score well on its
documents and still ship the same file four times.

## Hand-off targets outside the family

A loop skill may hand off to these. Each also works without a loop.

| skill | answers | its own hand-offs |
|---|---|---|
| `requeue` | what to work on next, from the queue | ranks against what `sharpen-intent` produced |
| `sharpen-intent` | what the work is for, from the purpose document | re-run `requeue` after it changes; `loop-doctor` checks the loop is anchored to it |
| `wake-weight` | what every session or run pays before it starts, from the files loaded at start | duplicated rules → `loop-doctor`; a queue too heavy to read → `requeue` |
| `graph-engineer` | the shape of one run's work, from a Workflow script or an agent prompt | the loop around runs → the family above |
