### Loop tick

**One unattended run: pick, do, verify, record, stop. No one is watching.**

1. Load the loop's rules (the repository's loop file) and the resume state. Load nothing else at
   wake; `audit-harness#cost` measures what a wake costs.
2. Pick one item (a second opinion's pick judgment, when one is installed:
   `decide#second-opinion`). An item that is not yet a task goes back to the queue with its
   question (`prioritize#next`).
3. Do it through its playbook (`feature`, `bug-fix`, …), trying and adjusting until a stop rule
   holds (`decide#stop-on-a-rule`).
4. Verify with a verifier that did none of the work (`rules#fresh-reviewer`), and grade the
   evidence.
5. Gate: a reserved kind waits for the user as a logged ask. A tick never approves its own gate.
6. Record one line, written last: the item, the outcome, the evidence, the cost.
7. Re-arm or stop: the stop sentinel, the budget, an empty queue. Re-planning from intent is a gated
   proposal, never an action.

**Reply:** the tick's record line.
