---
name: loop-atlas
description: "Use when someone wants to see, map or diagram their agent loop or pipeline end to end, or wants an overview of their AI crew: each agent, what it is good at, when to summon it. Draws one animated page. Not for judging the loop (loop-doctor) or its cost (loop-economist)."
disable-model-invocation: true
---

# Loop atlas

People ask two things about a multi-agent loop that its files do not answer
directly: what happens on one run, and who is on the team. This skill answers
both on one page. The top half is one tick, drawn by actor and animated once.
The bottom half is the crew, one card per agent, where every value comes from
the agent's own file, its tool grant or its observed runs.

## Rules

- `principle-write-nothing-unasked`: the page is the output, with a receipt in
  its footer. Nothing is written to the target repo.
- **Invent nothing.** A card value that cannot be traced to a file, a tool
  grant or a run prints `—`. People route real work by this deck, so a
  plausible number is worse than a hole.
- **Draw the gaps.** A stage with no evidence and a class with no agent appear
  as labeled holes, never left out.
- **Cite every stage.** Each stage carries a `file:line`, or the words *no
  evidence in any file*.
- **Never quote a transcript.** Counts and ids only.
- **Install nothing.** The page animates itself with inline SVG and CSS.

## Steps

1. **Collect.**

   ```bash
   node <skill-dir>/scripts/atlas.mjs <repo-path> --since 30d > <scratchpad>/atlas.json
   ```

   It returns the roster (agent files, their tools, model and inferred class),
   the skills on hand, observed summons per subagent type with average brief
   length, skills invoked, main versus subagent tokens, tools used inside
   subagents, and the flow evidence: lines that fire, select, act, verify,
   gate, record and stop, plus `emptyStages`, the stages no file supports.
   With no transcripts, the deck still draws from the definitions; say once on
   the page that runs were not observed, not on every card.
   **Done when:** `atlas.json` exists and you know which stages are empty.

2. **Draw the tick** per `references/flow-spec.md`: one tick left to right,
   one lane per actor, the re-arm edge returning underneath, every exit the
   tick can take, the file name on every stage, and each empty stage dashed
   and labeled *no evidence*. If the person is really asking whether the loop
   is safe, stops or contradicts itself, say this picture is the wrong tool and
   hand off to `loop-doctor`.
   **Done when:** every stage has an actor and a citation or a labeled gap.

3. **Deal the cards** per `references/card-spec.md`. Besides the defined
   agents, three cards are easy to forget and required when the evidence
   supports them: the **main actor** (the session itself, often the most
   expensive), any **undefined but summoned** subagent type, and each
   **vacancy**, a class with no agent (`VERIFIER — vacant` is the most common
   and the costliest). Order the deck by observed summons, never-summoned and
   vacancies last.
   **Done when:** every card has a weakness, every ability a cost, and the summons
   on the cards add up to the window total.

4. **Publish** per `references/page-spec.md`: the flow and its evidence table
   first, the deck and window counts second, then at most 5 bullets, each
   naming something visible on the page. A judgment the picture does not show
   belongs to `loop-doctor` or `loop-economist`. Publish with the host's artifact or page tool,
   if any; otherwise leave the page at `<scratchpad>/<loop>-atlas.html` and give its path.
   **Done when:** the page renders in light and dark, with motion off, and loses no
   information.

5. **A still or a video, only if asked.** Export the page's own SVG, or record
   the page. Never draw the loop a second time: two drawings drift. When the
   loop changes, run the collector again first.
   **Done when:** the still or recording matches the page, gaps included.

## Judgment calls

- **A lane that both builds and verifies needs no caption.** Laying the flow
  out by actor makes that finding visible on its own.
- **Stats must mean the same thing on every card.** `cost 5` means expensive
  everywhere on the page, or the deck teaches the wrong routing.
- **The weakness is the most useful field.** "Never hand it work it wrote
  itself" prevents a bad summon; a list of strengths prevents nothing.
- **Never summoned is worth printing.** An agent nobody calls is either a gap
  in the loop's rules or dead weight. State the fact; the reader decides.
- **Card-shaped, not cartoon.** No lore, levels or battle stats.
- **Motion shows order only.** The still frame carries every label and value.

## Files

- `scripts/atlas.mjs`: roster and flow collector; `--self-test`.
- `references/flow-spec.md`: what the tick shows, layout, animation, SVG
  technique.
- `references/card-spec.md`: the card fields and how each is derived.
- `references/page-spec.md`: the published page.
- `evals/`: prompts, fixture, and `gauntlet/BAR.md`, the bar a blind critic
  grades pages against.

Sibling skills and hand-offs: `busy-office-mode`'s `references/loop-family.md`.

**Reply:** the page URL (or its path), then at most 8 lines: the tick in one sentence, how
many stages have no evidence, crew size and the most-summoned agent, and any
vacancy.
