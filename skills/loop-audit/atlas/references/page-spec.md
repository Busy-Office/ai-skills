# The page

One published page, flow first, crew below. Prose on the whole page stays
under 400 words. The text form uses the headings `The flow` and `The crew`;
the bar check looks for them.

```
# <project> — the loop and its crew           <window · collected date>

<one sentence: what fires it, what one tick does, how it ends>

## The flow                                    ← inline animated SVG
  trigger → wake → select → act → verify → gate → record → re-arm/stop
  actor lanes · file names · gaps drawn as gaps
  ▸ replay   (a button; no autoplay loop)

| stage | actor | reads / writes | evidence |
|---|---|---|---|
| select | main actor | BACKLOG.md | CLAUDE.md:6 |
| verify | — vacant — | — | no evidence in any file |

## The crew                                    ← card grid, 3 across
  <card> <card> <card>
  <card> <card> <vacancy card>

| in the window | |
|---|---|
| summons | scout 12 · verifier 3 · <none> |
| skills invoked | tdd 4 · review 1 |
| subagent tokens | X of Y total |
| never summoned | <agents defined but unused> |

## What the picture shows
<at most 5 bullets, each naming something visible: a vacancy, a lane that
builds and verifies, an agent never summoned, a stage with no file behind it>

---
*Read N files and M transcripts · window · target repo untouched.*
```

## Rules

- **The table under the diagram is required.** The picture gives the shape;
  the table gives the file names that make it checkable.
- **Draw what exists, then what is missing.** Vacancies and evidence-free
  stages are drawn, labeled and listed.
- **Counts reconcile.** Summons on the cards add up to the window table;
  subagent tokens never exceed the total.
- **Accessible.** The diagram has a text alternative that says what fires the
  tick, how it picks work, who acts at each stage, who decides done, where it
  records and how it ends. "Vacant" is never shown by color alone; use dashes
  and the word.
- **Theme-aware and reduced-motion safe**, per `flow-spec.md`. Play once on
  load, then a replay button.
- **Deck order** is by observed summons, most first; never-summoned and
  vacancies last.
- **Footer receipt**: files read, transcripts read, window, target repo
  untouched.
