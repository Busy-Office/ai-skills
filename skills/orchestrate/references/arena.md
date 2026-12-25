# Arena: a multi-model bake-off

The `orchestrate` skill's third mode. Two or three builders on **different model families** make
the same slice, each in its own copy; judges who wrote none of them pick a winner against a bar
written first; the winner may take a graft from the others. It is the judge-panel pattern in
[graph/references/verification.md](../graph/references/verification.md) applied to whole builds.

**Use it** when a wrong pick is costly and the solution space is wide: a schema, a public interface,
a migration, a hard algorithm, anything later commits build on. Not for routine work: it costs
each builder's run plus the judges.

## Steps

1. **Write the bar first,** to a file, before any builder starts: the gate commands, the behaviours
   the slice must show, and how a tie breaks. "None clears the bar" is an allowed verdict.
   **Done when:** the bar's path is in every brief.
2. **Staff the arena** through the `agents` mode: one brief, word for word, for every builder; one
   model family per builder; each in its own worktree, branch, database and port
   (`principles-design#separate-before-serializing`). At most 3 builders at once
   (`principles-control#guard-the-machine`).
   **Done when:** every builder has its own copy and the same brief.
3. **Build.** Each builder returns its diff, its gate output and its claims graded Ran, Read or
   Inferred. A builder that cannot finish returns `BLOCKED` with why; it is out, not retried with a
   hint from another.
   **Done when:** every builder has returned or is out.
4. **Judge blind.** Fresh judges, on a family no builder used where one is at hand
   (`principles-verify#fresh-reviewer`), see the bar and the diffs labelled A, B, C, never the
   models. Each scores every entry against the bar alone and names the winner. Re-run each
   finalist's gate yourself before you trust a score.
   **Done when:** every judge has scored every entry and the gates are Ran by you.
5. **Graft, if one helps.** Start from the winner. Take a named part of a losing entry only when it
   clears a bar line the winner misses; record each graft as "from B: <part>, for <bar line>". Run
   the gate again after.
   **Done when:** the final branch passes the gate, with its grafts listed.
6. **Close.** Delete the losing worktrees, branches, databases and ports. Record the pick with the
   `decision` skill (method `panel`).

**Reply:** the bar, the entries with their model family and gate result, each judge's scores, the
winner, each graft and why, the cost (builders and judges run), and the cleanup done.
