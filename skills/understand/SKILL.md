---
name: understand
description: "Use when someone asks how X works or where something lives or should go (how), or why X is this way, why a choice was made, where a regression came from, or before undoing something that looks wrong (why). Traces every claim to file:line, commits or decision records."
---

# Understand

**Two questions, two modes.** "How does X work, where does it live" → **How**. "Why is X this way,
who chose it, where did this break" → **Why**. Both often → How first, then Why on the part that
surprised you. Run it as `/busy-office:understand how|why`, or name it as `understand#how` or
`understand#why`.

Other busy-office skills and principles named here are run by hand: read one from
`../<name>/SKILL.md` next to this skill's folder, and a `<skill>#<part>` from that skill's table.

## How

**Explain how X works well enough that someone can change it safely.** Give a working mental
model, not annotated source.

### Steps

1. **Scope.** Say what X is in one line. If it is ambiguous, state your reading and go on.
   **Done when:** X is one line the user could correct.
2. **Explore.** Narrow X (one module, a few files): read it yourself. Wide X (a subsystem, a
   feature across modules or services): split it into two or three angles that do not overlap,
   such as the data model, the request path and the background jobs, and send one read-only
   explorer per angle in one message (`principles-control#guard-the-machine`). Each brief asks for files
   and symbols with `file:line`, the flow traced, the surprises, and a grade on every claim
   (`principles-verify#prove-it-works`): findings, not prose.
   **Done when:** every angle has its findings.
3. **Write it once,** yourself or with one strong agent given every report, in the shape below.
   Open the `file:line` behind each main claim before it goes in.
   **Done when:** each main claim was checked against its line.

### The explanation

- **Overview:** what X is for and its shape, in three lines.
- **Key parts:** the few types, modules or tables that matter, one line each, with `file:line`.
- **The flow:** what happens in order, from trigger to result. Past four hops, add a small diagram.
- **Where things live:** path, then what is there.
- **Gotchas:** what surprises someone changing it: an ordering, hidden state, a second copy, a flag.

Drop a section that does not apply. Leave out behavior nobody needs to know to change X.

**Reply:** the explanation, then one line on what was not explored.

## Why

**Find the reasons X is the way it is, with evidence.** Keep what the record says apart from what
you infer.

### Steps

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
   (`principles-control#guard-the-context-window`, `principles-control#guard-the-machine`).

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
   Inferred (`principles-verify#prove-it-works`). Never present an inferred reason as the recorded one.
   **Done when:** every reason has a source and a grade.

**Reply:** the answer in one or two lines; each reason with its source and grade; the sources that
came up empty; and, if the reason no longer holds, what changing X would take.
