# Cost

Detail for the `check-tooling` skill. Two read-only collectors measure what agent work costs. They
read session transcripts and git history and run nothing of the project's except `git log`.

## What each run cost and shipped

```
node <skill-dir>/scripts/runs.mjs <repo-path> --since 14d > <scratchpad>/runs.json
```

Evidence only, no scores: sessions, tokens, commits, tokens per commit, model per session, and
thrash (the same tool call repeated after a failure). Read it for:

- **tokens per commit** over the window, and its trend against the previous window;
- **work redone:** thrash sessions and commits that revert or redo earlier ones;
- **the right model:** a strong model on searches and lookups, or a cheap one on code a test cannot
  pin (`run-agents#brief`).

## What every session pays before it starts

```
node <skill-dir>/scripts/weight.mjs <repo-path> --ticks <N> --since 30d > <scratchpad>/weight.json
```

The startup preamble: the rules files an agent is given, the imports they pull in, the records they
tell it to read, the playbooks it opens every time; each file's size, how fast it grows, and the
total across N runs. Read it for:

- **the heaviest files** and what in them changes no behavior (`rules#subtract-before-you-add`);
- **a rule repeated** across loaded files: keep one copy;
- **a record read every time** that only one step needs: load it at that step instead.

## Rules for the numbers

- Name what each number counts and what limits it before acting on it
  (`rules#explain-the-number`). No transcripts → say the token figures are not measured; git
  figures still stand.
- Compare windows of the same length on the same repository; one window is a reading, not a trend.
- Each script has `--self-test` on its fixtures; run it after any change to a script.

**Reply:** tokens per commit and its trend, the work redone, the model fit, the preamble total and
its three heaviest files, each figure with its window and source (Ran).
