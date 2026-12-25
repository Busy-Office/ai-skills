# Agent cards

One card per agent, laid out like a trading card so a reader can pick the
right agent for a job from the card alone. The layout is the only playful
part; every value on it is evidence.

## Layout

```
┌─────────────────────────────────────────┐
│ NAME                     class · model  │
│ ┌─────────────────────────────────────┐ │
│ │  emblem (emoji or inline SVG)       │ │
│ └─────────────────────────────────────┘ │
│ Good at: <one plain line>               │
│                                         │
│ ABILITIES                               │
│  ▸ <name> — <what it does> · cost <…>   │
│  ▸ <name> — <what it does> · cost <…>   │
│                                         │
│ REACH ████░ 4   PRECISION ███░░ 3       │
│ COST  ██░░░ 2   AUTONOMY  ████░ 4       │
│                                         │
│ SUMMON WHEN  <the trigger, one line>    │
│ WEAKNESS     <what it must never get>   │
│ HANDS OFF TO <card or stage>            │
│                                         │
│ Seen: 12 summons · avg brief 40 words   │
│ Tools: Read · Grep · Glob               │
└─────────────────────────────────────────┘
```

## Fields

**Name and model** come from the agent file's frontmatter.

**Class** is one of `scout` (finds), `planner` (decides the shape), `builder`
(changes code), `verifier` (checks someone else's work) or `scribe` (records,
reports, publishes). Read it from the name first, since people name agents by
their job (`ui-tester`, `skeptic`), then from what the description says the
agent does. A refusal clause says what the agent must not do, so "refuses to
edit code" never makes a builder. When the name and the description disagree,
say so in one line on the card instead of picking one quietly.

**Good at** is one plain line that could not describe any other agent.
"Sweeps many files and returns only the conclusion" works; "powerful search
capabilities" does not.

**Abilities**: 2 to 4, each drawn from the agent's own instructions and each
with a cost: a fresh context, a token figure, a wall-clock time, or one
commit. An ability the file does not grant is not on the card. An ability
with no cost is advertising.

**Stats** are 0 to 5 bars, each derived from something:

| stat | meaning | derived from |
|---|---|---|
| reach | ground one summon covers | tool grant (Glob, Grep, WebFetch are wide); whether it gets its own context |
| precision | how narrow and checkable the output is | whether the file states an output shape; observed average brief length |
| cost | what one summon spends; label it **5 = expensive** | observed average tokens per run when the runs show it; model and re-reading behavior only for agents never summoned |
| autonomy | how far it goes without a human | tool grant (write access, Bash); whether its instructions end at a gate |

A stat that cannot be derived prints `—`.

**Summon when** is the concrete trigger in the caller's words: "you need every
call site of X without the file dumps."

**Weakness** is what the agent must never be handed, and every agent has one:
"an item with no acceptance test", "work it wrote itself", "anything needing a
credential". A strength in disguise ("too thorough") is not a weakness.

**Hands off to** names the next card or stage. Together, the hand-offs must
rebuild the flow diagram. A card that hands off to nothing is either the last
stage or a dead end; the page says which.

**Seen** gives observed summons in the window, average brief length, and,
from the agent's own subagent transcripts, average tokens per run, the model
it actually ran on, and its most-used tools. `Never summoned in <window>` is a
valid value; print it. When the runs used a different model from the one the
file declares, the card shows both: that is a finding.

## Cards beyond the defined agents

- **Main actor.** The session itself is an agent, usually the most expensive
  one. Give it a card with its real model mix, or the deck implies subagents
  do the work when mostly they do not.
- **Undefined but summoned.** A subagent type the runs used that no file
  defines (built in, or from a plugin). Build the card from what the runs
  show and mark it *undefined here*.
- **Vacancy.** A class with no agent, drawn as an empty slot:
  `VERIFIER — vacant`. A missing verifier is the most common vacancy and the
  most expensive.

## Tone

Literal enough to route real work. Flavor lives in the layout, the emblem and
the class name. No invented lore, levels, evolution or battle stats.
