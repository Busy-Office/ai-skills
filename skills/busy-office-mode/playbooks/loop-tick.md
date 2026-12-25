### Loop tick

**One unattended run: pick, do, verify, record, stop. No one is watching.**

1. Load the loop's rules (the repository's loop file, written from the wake-prompt skeleton,
   `loop-audit/doctor/references/wake-prompt.md`) and the resume state. Load nothing else at wake;
   `loop-audit#economist` measures what a wake costs.
2. Pick one item (a second opinion's pick judgment, when one is installed:
   `decision#second-opinion`). An item that is not yet a task goes back to the queue with its
   question (`queue-and-intent#queue`).
3. Do it through its playbook (`feature`, `bug-fix`, …), trying and adjusting until a stop rule
   holds (`decision#stop-on-a-rule`).
4. Verify with a verifier that did none of the work (`principles-verify#fresh-reviewer`), and grade the
   evidence.
5. Gate: a reserved kind waits for the user as a logged ask. A tick never approves its own gate.
6. Record one line, written last: the item, the outcome, the evidence, the cost.
7. Re-arm or stop: the stop sentinel, the budget, an empty queue. Re-planning from intent is a gated
   proposal, never an action.

**Reply:** the tick's record line.
