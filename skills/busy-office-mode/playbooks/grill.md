### Grill

**Settle a decision tree with the owner, one round at a time.**

1. Say the goal and the problem back (`in-your-own-words`), above the first round's questions; the
   user corrects it only if it is wrong.
2. Write the tree: the decision, and the questions it hangs on, ordered so each answer unblocks the
   next.
3. Answer what evidence can answer yourself (`principle-decide-at-the-right-level`); only the rest
   go to the owner.
4. Ask a round of at most five questions, each with options and your recommendation, plain words
   first (`principle-names-first`).
5. Record each answer, numbered (Q1, Q2, …), in the owner's words, with what it settles. If the user
   keeps a decision log (`~/.claude/decision-log.jsonl`), log each question the way their "How I
   work" rules say. `busy-office:automate-me` is run by the user, not by you.
6. Plan the next round from what the answers opened. Stop when every branch is settled or parked
   with a reason.

**Reply:** the settled list (question, answer, what it settles), what is parked and why, and what to
build first.
