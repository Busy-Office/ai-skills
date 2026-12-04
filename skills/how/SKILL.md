---
name: how
description: "Use when someone asks how X works, wants a walkthrough before changing it, or asks where something lives or should go. Explains the overview, key parts, flow, locations and gotchas, each traced to file:line. Not for why it was built that way (use why)."
---

# How

**Explain how X works well enough that someone can change it safely.** Give a working mental
model, not annotated source.

## Steps

1. **Scope.** Say what X is in one line. If it is ambiguous, state your reading and go on.
   Done when: X is one line the user could correct.
2. **Explore.** Narrow X (one module, a few files): read it yourself. Wide X (a subsystem, a
   feature across modules or services): split it into two or three angles that do not overlap,
   such as the data model, the request path and the background jobs, and send one read-only
   explorer per angle in one message (`principle-guard-the-machine`). Each brief asks for files
   and symbols with `file:line`, the flow traced, the surprises, and a grade on every claim
   (`principle-prove-it-works`): findings, not prose.
   Done when: every angle has its findings.
3. **Write it once,** yourself or with one strong agent given every report, in the shape below.
   Open the `file:line` behind each main claim before it goes in.
   Done when: each main claim was checked against its line.

## The explanation

- **Overview:** what X is for and its shape, in three lines.
- **Key parts:** the few types, modules or tables that matter, one line each, with `file:line`.
- **The flow:** what happens in order, from trigger to result. Past four hops, add a small diagram.
- **Where things live:** path, then what is there.
- **Gotchas:** what surprises someone changing it: an ordering, hidden state, a second copy, a flag.

Drop a section that does not apply. Leave out behavior nobody needs to know to change X.

**Reply:** the explanation, then one line on what was not explored.
