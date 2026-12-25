# The loop concept

The loop every review compares against and setup mode writes: it works through a roadmap while a
person reads a summary instead of answering questions, and it makes items good, not only done, at a
cost it can justify.

It assumes no particular project, layout, agents, model or scheduler. Every `<PLACEHOLDER>` maps to
one of the project's files or agents. A slot the project can't fill is a finding, not a flaw in the
concept.

## Two principles

**The person leaves the critical path, not the decision.** The loop decides everything reversible
and records why. It logs everything irreversible, works around it, and lets the person answer when
they can. What stays human: new directions, one-way doors, raising a budget, turning the loop back
on, editing intent.

**Good, not just done, in proportion.** Verify asks *does it work*; challenge asks *could it be
better*. Both run, but challenge is spent where a better idea matters (milestones, standard items),
not on every rename.

## Two loops

```mermaid
flowchart LR
  subgraph OUTER["outer loop: one tick"]
    P[pick] --> C{clear?}
    C -- no --> CL[clarify] --> P
    C -- yes --> IN
    IN --> R[record] --> X{roadmap<br/>empty?}
    X -- no --> P
    X -- yes --> PL[planner:<br/>next slice from intent]
    PL --> P
  end
  subgraph IN["inner loop: one item"]
    H[hypothesis] --> T[try<br/>isolated branch] --> V[verify] --> K{right?}
    K -- "no, tries left" --> A[adjust<br/>implementation only] --> H
    K -- "yes / plateau / out of tries" --> OUT[keep best · log gap]
  end
```

A milestone (a group of items that finish together) ends with one milestone review. Stops are
checked at wake and after every try.

## Roles

Five jobs. One agent may hold several, but the verifier never shares the doer's context.

| role | job | default tier | rule |
|---|---|---|---|
| **picker** | choose the next item and its level | a second opinion's `pick` + `item-check` if present, else code (first unblocked in order) | never the strongest model |
| **clarifier** | give an unclear item an object and a test | main | writes an **assumption** beside the item, never over an acceptance line a person wrote; an item with none gets a `proposed` one, and only reversible work proceeds on it (`queue-and-intent#queue` does this well) |
| **doer** | the work, with the skills it needs | main | may not change the acceptance test or the bar |
| **verifier** | fresh context, default FAIL, PASS only on evidence it ran or read itself | small for mechanical checks, else main | always runs; a second opinion only tells it where to look hardest |
| **planner** | propose the next slice from intent; run the milestone review | strongest | rare and high-leverage |

## A second opinion at fixed points

If the project has a second-opinion adapter whose `health` judgment passes (`decision#second-opinion`), it answers
typed questions at eight points. **The adapter advises; code decides.** A confident answer is followed and logged with its run id. A low-confidence,
`unverified` or refused answer falls back to the smart agent for that one decision. Without an
adapter every point falls back the same way, at higher cost. A loop that stops when the adapter is
unreachable is a finding.

| # | point | judge | answers | fallback |
|---|---|---|---|---|
| 1 | dispatch | `pick`, then `item-check` on the pick | next item · clear, needs clarifying, or needs a person · level · one-way door | picker rule + clarifier |
| 2 | after the doer, before the verifier | `rules-check` (one question per rule in the loaded rules file) | each rule: complies, violates, not enough evidence | verifier reads the rules |
| 3 | verify, first pass | `completion` (with the action trace and allowed scope) | complete · in scope · claim outruns evidence | the verifier alone, which always runs |
| 4 | inner loop, after each try | `progress` | improved · plateau (stop, keep best) · worse (change approach) | plateau rule on measurements |
| 5 | before a consequential action | `tool-guard`, from the adapter's pre-tool-use hook | allow, confirm, review, deny | the one-way class list |
| 6 | roadmap empty, per proposed item | `slice-check` | which intent clause it serves · implied step or new direction | planner's labels, all gated |
| 7 | milestone review, per critique | `critique-check` | cites intent, a standard, a measurement, or nothing (dropped) | reviewer's own citations |
| 8 | untrusted input feeding the roadmap or a prompt | `injection` | risk type · severity · allow, review, block | treat as untrusted, human review |

- **In code, not memory.** The driver calls points 1–4 and 6–8 at fixed places; point 5 is a
  `PreToolUse` hook. A skill that fires only when the agent remembers it is not a loop step.
- **The loop labels its own data.** Each answer has a later ground truth the loop already produces:
  the verifier's verdict (1, 3), rework (1, 2), whether the kept try survived the milestone review
  (4), whether a proposal was approved (6). Record each with the adapter's `outcome`. Thresholds start
  `calibrated: false` and are re-set from these labels by the weekly cost review, as proposals,
  never by the loop itself.
- **Evidence is attached, not typed.** Each kind of work has a fixed set of attached evidence (diff
  stat, test output, lint, build), so every call has the same shape and a threshold can hold.

## The roadmap

Wherever the project keeps it. Every item has an **id**, an **order**, a **status** and an
**acceptance line**; an item missing one is not dispatchable and goes to the clarifier. A
**milestone** tag groups items for review. **Goal-level exit criteria** make "roadmap done"
checkable.

## The inner loop

- **Hypothesis first:** *I expect X to improve because Y, measured by Z.* Verify checks the
  prediction, not only pass or fail.
- **Isolated:** each try on its own branch or worktree; only the kept try is merged; rejected tries
  stay in the item's experiment log.
- **Adjust the implementation, never the bar.** A wrong-looking acceptance test or standard is a
  finding for the clarifier or the person, not a lever.
- **Stop at the first of:** bar met · plateau (the last try closed no finding and moved no
  measurement) · out of tries. Below the bar, keep the best try and log the gap; flag `NEEDS-HUMAN`
  only for a one-way door. A stuck item never stalls the roadmap.
- **`VALIDATE`:** where only real use can settle "is this better", ship the best candidate
  reversibly and flag it for the person or real analytics. No live experiments on users unattended.
- **The log teaches:** the next try reads the experiment log and doesn't repeat a rejected idea. A
  critique that recurs across items is proposed as a written standard.

## Levels

| level | for | steps | tries | rough cost |
|---|---|---|---|---|
| **light** (most items) | fixes, small clear tasks | do → verify on evidence | ≤ 2 | 1× |
| **standard** | a feature, a new component | hypothesis → do → verify → **one** critique lens for the kind of work | ≤ 3 | 1.8× |

The picker sets the level and logs why. No per-item panels or variants; those belong to the
milestone review.

## The milestone review

Once per milestone, by the planner:

- **Two lenses**, the most relevant ones, on **the running thing** where there is one (screenshots
  at several widths, the flow clicked through, an accessibility scan), else on the code. They never
  saw the tries, so they are also the independent final check.
- **One adversarial question:** what is the strongest case against this design?
- **Variants only on a structural finding:** two, compared by the same lenses; the loser is logged.
- **Output:** improvement items on the roadmap, each citing its finding and bar clause, ranked with
  everything else.

**The bar**, in order of authority: intent (does it serve the stated user and goal better?) →
written standards (design rules, accessibility level, performance budgets) → measurements (scores,
sizes, tests, screenshots). Critique that cites none of them is opinion and is dropped. The loop
reads the bar and never writes it; proposed standards go through the gate.

## Cost

- **Improvement share:** at most 20% of the loop's tokens go to improving finished work, so the
  loop finishes.
- **Caps** in config, both enforced: per item (stop, keep the best, log the gap) and per week (then
  light items only, or pause until the period resets).
- **Model tiers** per the roles table; the strongest only for the planner and milestone review.
- **Pruned by evidence:** a weekly `loop-audit#economist` pass compares cost per level and per review
  with what each changed, and proposes cuts. The loop never changes its own budget.

Rough guess, not measured: 70% light, 25% standard, one milestone review per ten items gives about
1.5 to 1.7 times the cost of a loop with no challenge.

## Doors, stops and escalation

| stage | target |
|---|---|
| trigger | one scheduler entry; the cadence stated once in the loaded rules; a `<HALT>` file checked at wake |
| wake | read `<RESUME>` (short, rewritten) → `<ROADMAP>` → `<GATE LOG>`; an overlap lock; state files under an archive rule |
| gate | classed when the decision arises: **two-way door: decide, record why, continue; one-way door (data loss, migrations, releases, spending, external messages, permissions): log the fail-closed reading to `<GATE LOG>`, work around it, the person answers later** |
| record | one state file, written last; closed outcome words; one commit per tick |
| stop | goal met · per-week cap · one item failed 3 times · no progress in `<N>` ticks · `<HALT>` · `steady-state` |
| escalate | one asynchronous channel (`<CHANNEL>` plus a `NEEDS-HUMAN` line), once per new entry; the loop moves on to other work |

The person approves new directions, answers one-way doors and reads a daily summary. Everything
else is on the log.

## Configuration

One file the loop reads and never writes. Illustrative defaults:

```json
{
  "roadmap": "<ROADMAP>",
  "intent": "<INTENT>",
  "levels": { "light": { "tries": 2 }, "standard": { "tries": 3, "lens": true } },
  "lenses": { "ui": ["ux", "design"], "backend": ["engineering"], "default": ["engineering"] },
  "milestone_review": { "lenses": 2, "variants_on_structural_finding": 2 },
  "improvement_share": 0.2,
  "caps": { "tokens_per_item": null, "tokens_per_week": null },
  "models": { "picker": "second-opinion|code", "clarifier": "main", "doer": "main", "verifier": "small|main", "planner": "strongest" },
  "stops": { "item_failures": 3, "no_progress_ticks": 5 },
  "halt_file": "<HALT>",
  "escalation": "<CHANNEL>"
}
```

A `null` cap is a finding: an unwritten cap doesn't exist.

## Paste-ready rules

For the rules file the driver loads, reworded with the project's names. A project binds them through
`wake-prompt.md`: its slots hold the project's commands and files, and these rules are not copied
twice.

```
Each tick:
1. If <HALT> exists, stop. Read <RESUME>, then <ROADMAP>, then <GATE LOG>.
2. Pick the first unblocked item with id, order, status and acceptance line
   (ask a second opinion when available; follow a confident pick, else decide yourself;
   log the pick and why). Items without an acceptance line go to the
   clarifier; its answer is recorded on the item as an assumption.
3. Set the level (light / standard). Run the inner loop on an isolated
   branch: hypothesis → try → verify (separate context, default FAIL, evidence
   only) → adjust the implementation, never the acceptance line. Stop at
   bar met, plateau, or out of tries; keep the best, log the gap.
4. One-way doors: log the fail-closed reading to <GATE LOG>, don't do them,
   move on. Everything reversible: decide, log, continue.
5. Record once, last: outcome word, run ids, cost. Commit.
6. When a milestone's items are all done, run the milestone review before
   the next pick.

When no roadmap item is unblocked:
1. If every goal-level exit criterion in <ROADMAP> is met, record
   `steady-state` and stop re-arming until <INTENT> or <ROADMAP> changes.
2. Otherwise the planner reads <INTENT> and <ROADMAP> and drafts the next
   slice: 3–7 items, each with an acceptance line and the intent clause it
   serves. The next step the intent already implies is added `ready`; a new
   direction is added `proposed` with one entry in <GATE LOG>. Never edit
   <INTENT>.
3. Continue with the first `ready` item.
```

## The slots a review checks

Report each slot as **present** (file:line), **partial** (what is there and what isn't),
**missing** (the file:line where it should live), **contradicted** (both answers, with lines), or
**not applicable** (why), including **not applicable — owner decision** with the file:line where
the owner decided. The concept never overrides a recorded owner decision: note the difference once
and move on. Present slots show in the scores; every other slot gets one row. c1 to c6 matter most.

- **The config wins for numbers.** Tries, stops, levels, caps, share, lenses and models live in the
  config; the rules file says what happens and points there for how many. A number in both is
  *Redundant*.
- **The config belongs to the owner, like intent.** A config inside a file the loop writes (a field
  block in the roadmap, say) that sets the loop's own caps or gates is self-approval (c4): *Invalid*
  if the loop has written it, *Risk* if it could. A config read only in some states is **partial**;
  say when it is read.

| # | slot | section |
|---|---|---|
| c1 | a separate verifier that can run what it checks, default FAIL | Roles |
| c2 | the doer can't change an acceptance line, a standard or intent | Inner loop |
| c3 | stops: goal met · cap · 3 failures of one item · no progress · `HALT` · steady state | Doors |
| c4 | one-way doors logged fail-closed and worked around; the loop can't answer its own gates | Doors |
| c5 | caps per item and per period, written in one place | Cost |
| c6 | a bounded challenge step (one lens on standard items, a review per milestone) | Milestone review |
| c7 | picker, clarifier (writes assumptions) and planner each held by someone | Roles |
| c8 | items carry id, order, status, acceptance; milestone tags; goal-level exit | Roadmap |
| c9 | inner loop: hypothesis per try · try limit · plateau stop | Inner loop |
| c10 | tries isolated on a branch or worktree; only the kept one merged | Inner loop |
| c11 | an experiment log per item that the next try reads | Inner loop |
| c12 | `VALIDATE` for what only real use can settle; no live experiments on users | Inner loop |
| c13 | item levels, chosen and logged | Levels |
| c14 | milestone review: two lenses on the running thing, the strongest case against, variants only on a structural finding, output as roadmap items | Milestone review |
| c15 | a written bar (intent → standards → measurements); uncited critique dropped | Milestone review |
| c16 | an improvement share | Cost |
| c17 | models tiered by role | Cost |
| c18 | a weekly cost review (`loop-audit#economist`) that proposes cuts | Cost |
| c19 | each second-opinion point 1–8 called from code, a hook, or a script the rules tell the session to run, with its fallback; one row per point that isn't | second opinion |
| c20 | second-opinion outcomes recorded against run ids | second opinion |
| c21 | one trigger · wake read order · overlap lock | Doors |
| c22 | one state file, written last, closed outcome words | Doors |
| c23 | one escalation channel, named concretely | Doors |
| c24 | untrusted input screened before it reaches an agent | second opinion, gate |
| c25 | the empty-roadmap rule: next slice from intent; implied step `ready`, new direction `proposed` plus a gate | Paste-ready rules |
| c26 | the config file exists and is the one place for levels, caps, share, lenses, models, stops | Configuration |

Without a second opinion, c19 and c20 are one row: "second opinion not used; each point falls back to the smart agent". That
is present, not missing.

**Every `<PLACEHOLDER>` becomes a real name** in the review and in setup: the roadmap, intent, gate
log, resume and rules files, the `HALT` path, the config file (`loop.config.json` unless one
exists), and a concrete escalation channel (a command, a file the owner reads, a chat), never "a
notification". A name the review introduces (a new file, a status word such as `proposed` or
`VALIDATE`, a channel the project lacks) counts as real if the review defines it and marks it
*proposed*; in setup the person confirms it.
