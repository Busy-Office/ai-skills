# The loop family

Three skills examine an autonomous engineering loop: the routine that wakes on a schedule, works
with no one watching, and re-arms. Each answers one question and passes the rest on. Their
hand-offs are written here and nowhere else.

| question | skill | reads | passes on |
|---|---|---|---|
| Is the design sound and safe, and does it stop? | `loop-doctor` | the loop's documents | what the runs cost → `loop-economist`; unclear queue items → `requeue`; a vague purpose → `sharpen-intent`; the shape inside one tick → `graph-engineer`; cheap judgments → `jev`, if installed |
| What do the runs cost, and is the right agent doing the work? | `loop-economist` | transcripts, commits, and the files every run loads at start | it names the binding constraint: the design → `loop-doctor`; the actor → its own prescriptions, or `graph-engineer` when the fix is the run's shape; the input → `requeue`; the preamble → its own cuts, a rule repeated across loaded files → `loop-doctor`, a queue too heavy to read every tick → `requeue`; cheap work aimed at nothing → `sharpen-intent` |
| What does it look like, and who is on the crew? | `loop-atlas` | definitions and observed summons | it only draws; its gaps and vacancies feed `loop-doctor` and `loop-economist` |

`loop-doctor` and `loop-economist` look at the same loop from opposite sides. A loop can score well
on its documents and still ship the same file four times.

## Hand-off targets outside the family

A loop skill may pass work to these. Each one also works with no loop at all.

| skill | answers | its own hand-offs |
|---|---|---|
| `requeue` | what to work on next, from the queue | ranks against what `sharpen-intent` produced |
| `sharpen-intent` | what the work is for, from the purpose document | run `requeue` again after it changes; `loop-doctor` checks the loop is anchored to it |
| `graph-engineer` | the shape of one run's work, from a Workflow script or an agent prompt | the loop around the runs → the family above |
