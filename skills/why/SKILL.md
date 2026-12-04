---
name: why
description: "Use when someone asks why X works this way, why a choice was made, where a regression came from, or before undoing something that looks wrong. Finds the reasons in git history and decision records, cites each, and lists what came up empty. Not for how it works (use how)."
---

# Why

**Find the reasons X is the way it is, with evidence.** Keep what the record says apart from what
you infer.

## Steps

1. **Anchor.** Find X in the code: files, line ranges, symbols. If vague, state your reading.
   **Done when:** X has a file and line range.
2. **Seed from git.**

   ```
   git blame -L <start>,<end> <file>
   git log --follow --oneline -20 -- <file>
   git log -1 --format=%B <commit>      # full message of each commit that shaped it
   git log -S'<symbol>' --oneline       # when a symbol appeared or vanished
   ```

   If a commit names a pull request or issue, read it (`gh pr view <n>`).
   **Done when:** you have the commits that introduced and last changed X.
3. **Search every source the project keeps.** More than two to read: subagents in parallel
   (`principle-guard-the-context-window`, `principle-guard-the-machine`).

   | source | where |
   |---|---|
   | commits | the messages and diffs from step 2 |
   | decision records | wherever the repository keeps them (`docs/adr/`, `docs/decisions/`, ...) |
   | decision log | the project's or user's log, if their rules name one; search by topic |
   | design pages | for a business rule, the page that defines it and the source it rests on |
   | other notes | any knowledge base or dependency map |
   | issues and pull requests | the discussion linked from the commits |

   Record each source that held nothing, with its query: "no decision record mentions X
   (searched `docs/decisions/` for 'X', 'Y')". An empty source is an answer; it saves the next
   person the search.
   **Done when:** every source has a hit or a stated empty query.
4. **Grade each reason.** A commit or record that says so is Read; a reason you deduce is
   Inferred (`principle-prove-it-works`). Never present an inferred reason as the recorded one.
   **Done when:** every reason has a source and a grade.

**Reply:** the answer in one or two lines; each reason with its source and grade; the sources that
came up empty; and, if the reason no longer holds, what changing X would take.
