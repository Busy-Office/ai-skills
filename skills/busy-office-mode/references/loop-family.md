# The loop family

Three `loop-audit` modes examine an autonomous engineering loop: the routine that wakes on a schedule, works
with no one watching, and re-arms. Each answers one question and passes the rest on. Their
hand-offs are written here and nowhere else.

| question | skill | reads | passes on |
|---|---|---|---|
| Is the design sound and safe, and does it stop? | `loop-audit#doctor` | the loop's documents | what the runs cost → `loop-audit#economist`; unclear queue items → `queue-and-intent#queue`; a vague purpose → `queue-and-intent#intent`; the shape inside one tick → `orchestrate#graph`; cheap judgments → a second opinion, if installed (`decision#second-opinion`) |
| What do the runs cost, and is the right agent doing the work? | `loop-audit#economist` | transcripts, commits, and the files every run loads at start | it names the binding constraint: the design → `loop-audit#doctor`; the actor → its own prescriptions, or `orchestrate#graph` when the fix is the run's shape; the input → `queue-and-intent#queue`; the preamble → its own cuts, a rule repeated across loaded files → `loop-audit#doctor`, a queue too heavy to read every tick → `queue-and-intent#queue`; cheap work aimed at nothing → `queue-and-intent#intent` |
| What does it look like, and who is on the crew? | `loop-audit#atlas` | definitions and observed summons | it only draws; its gaps and vacancies feed `loop-audit#doctor` and `loop-audit#economist` |

`loop-audit#doctor` and `loop-audit#economist` look at the same loop from opposite sides. A loop can score well
on its documents and still ship the same file four times.

## Hand-off targets outside the family

A loop skill may pass work to these. Each one also works with no loop at all.

| skill | answers | its own hand-offs |
|---|---|---|
| `queue-and-intent#queue` | what to work on next, from the queue | ranks against what `queue-and-intent#intent` produced |
| `queue-and-intent#intent` | what the work is for, from the purpose document | run `queue-and-intent#queue` again after it changes; `loop-audit#doctor` checks the loop is anchored to it |
| `orchestrate#graph` | the shape of one run's work, from a Workflow script or an agent prompt | the loop around the runs → the family above |
