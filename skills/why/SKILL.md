---
name: why
description: "Use for \"why does X work this way\", \"why did we pick Y\", where a regression came from, or before undoing something that looks wrong. Finds the reasons in git history and the project's decision records, cites each, and lists the sources that came up empty. How it works: the how skill."
---

# Why

Use it to find the forces that shaped X, with evidence. Keep what the record says apart from what
you infer.

## Steps

1. **Anchor.** Find X in the code: files, line ranges, symbols. A vague target → state your reading
   and go.
2. **Seed from git.**

   ```
   git blame -L <start>,<end> <file>
   git log --follow --oneline -20 -- <file>
   git log -1 --format=%B <commit>      # the full message of each commit that shaped it
   git log -S'<symbol>' --oneline       # when a symbol appeared or vanished
   ```

   A commit that names a PR or issue → read it (`gh pr view <n>`).
3. **Search every source the project has.** More than two to read → subagents in parallel
   (`principle-guard-the-context-window`), within the agent limit (`principle-guard-the-machine`).

   | source | where |
   |---|---|
   | commit history | the messages and diffs from step 2 |
   | decision log | the project's decision notes; the user's decision log, if they keep one, wherever their rules name it (`grep` it by topic) |
   | decision records | wherever the repository keeps them (`docs/adr/`, `docs/decisions/`, …) |
   | functional designs | for a business rule, the design page that defines its id and the source it rests on (`docs/design/`, or the path the project names) |
   | other notes | any knowledge base or dependency map the project keeps |
   | issues and PRs | the discussion linked from the commits |

4. **Record the empty ones.** List each source you searched and found nothing in, with its query:
   "no decision record mentions X (searched `docs/decisions/` for 'X', 'Y')". An empty source is an
   answer, and it saves the next person the search.
5. **Synthesize.** Each reason is either recorded (a commit or decision says so: Read) or inferred
   from the evidence (Inferred), per `principle-prove-it-works`. Never present an inferred reason as
   the recorded one.

**Reply:** the answer in one or two lines; each reason with its source and grade; the sources that
came up empty; and, if the reason no longer holds, what changing X would need.
