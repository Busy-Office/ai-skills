# The tick diagram

One picture of one whole tick, from what fires it to what re-arms or stops
it, with the actor on every stage and a file name under every claim. If a
reader still has to ask "and then what?", the picture failed.

## Contents

| element | drawn as | source in `atlas.json` |
|---|---|---|
| trigger | the entry, labeled with the real cadence | `flow.stages.trigger` |
| stages | trigger → wake → select → act → verify → gate → record → re-arm or stop | `flow.stages` |
| actor per stage | the card name, or `main actor` | roster and `observed.summons` |
| file per stage | what the stage reads or writes, by name | the evidence lines |
| loop-back | the re-arm edge, returning | trigger and stop |
| exits | every way a tick ends: done, gate, budget, error, stop sentinel | `stages.stop` and gate evidence |
| empty stages | a dashed gap labeled *no evidence* | `emptyStages` |

The gaps matter most. A flow drawn only from what exists looks healthy; a
stage reading `gate — no evidence in any file` gives the reader something to
fix today.

## Layout

Left to right, with the re-arm edge returning underneath. With more than one
actor, give each a horizontal lane so hand-offs visibly cross lanes. Fit one
screen: past ten stages, the extra detail goes in the table under the
picture.

## Animation

Animate one item's journey through one tick: it enters at select, moves stage
to stage, lighting each edge it travels, and leaves by the exit the files
actually produce. Nothing else moves. One pass of 8 to 14 seconds, then hold
the finished picture; replay is a button.

- **The still frame is complete.** Motion adds order, never information.
  Under `prefers-reduced-motion`, jump to the final frame.
- **One moving thing at a time.**
- **Timing is not to scale.** Known stage durations go in the table, not in
  the animation.
- Skip animation when the flow has fewer than four stages, or when the reader
  wants a reference picture rather than an explanation.

## Technique

Self-contained inline SVG animated with CSS; nothing fetched, no library.

- Semantic ids and classes: `id="stage-verify"`, `class="edge"`,
  `class="pulse"`. They make the page editable later.
- Edges draw on with `stroke-dasharray` and `stroke-dashoffset` animated to 0.
- The pulse is a small circle moving along the edge path with CSS
  `offset-path`, which reduced motion can stop. SMIL `<animateMotion>` ignores
  the media query; avoid it or hide the pulse under reduced motion.
- Stages enter with staggered `opacity` and `transform` via `animation-delay`.
- Colors are CSS custom properties on `:root`, redefined under
  `@media (prefers-color-scheme: dark)` and `:root[data-theme=…]`. Stroke and
  text both flip; a diagram that vanishes in dark mode is the most common
  defect.
- Wide diagrams scroll inside an `overflow-x: auto` container; the page never
  scrolls sideways.

```css
@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; }
  .edge { stroke-dashoffset: 0 !important; }
  .stage { opacity: 1 !important; transform: none !important; }
  .pulse { display: none; }
}
```
