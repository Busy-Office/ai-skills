---
name: loop-doctor
description: "Use when someone asks how their scheduled autonomous loop works (cron, /loop, a routine, a driver script), wants it reviewed, scored, made safer or set up, or says it is stuck, drifting, doing busywork or won't stop. Not for run costs (loop-economist) or the agents inside one run (graph-engineer)."
---

# Loop Doctor

A loop that runs on a schedule is described in many files: the scheduler, a driver, a skill, the
rules file, a definition of done, a gate log, a state file. They were written at different times
and they drift apart. The loop obeys whichever copy it happens to load.

This skill has two modes:

- **Review** (the default): one report, diagram first, score second, finding rows third. It costs
  the project nothing.
- **Setup** (only when asked to set up, design or rebuild a loop): ask the few questions the files
  can't answer, then write the loop's rules and config as one diff, after a yes.

Both measure the loop against `references/loop-concept.md`, the complete loop.

```mermaid
flowchart LR
  A["inventory<br/>read-only, ≤ 2 s"] --> B["map onto<br/>the tick"]
  B --> C["audit<br/>Invalid · Redundant · Risk"]
  C --> D["score<br/>10 × 0–5"]
  D --> E["prescribe"]
  E --> F["compare with<br/>the concept"]
  F --> G["write the review"]
  G -. only when asked .-> H["apply"]
```

## Reading rules

Follow `principle-write-nothing-unasked`. On top of it:

- **Read the digest, not the files.** The inventory's `rulesDigest` (the governing lines, with
  file:line) and `sections` (every heading's line range, marked `used` where the loaded rules
  point) are your reading. Open a file only to confirm a citation or to read a `used` section the
  digest can't settle. Batch those reads.
- **Budget: about 1,500 governing lines opened in all**: rules files, the sections a tick uses, the
  scripts the rules run, the intent and config. This skill's own files don't count.
- **State files are measured, not read.** The inventory gives each one's line count and growth;
  that number is the finding. A file under about 40 lines may be read whole; say so in the footer.
- **Don't open earlier reviews** (`priorReviews`). An old score anchors the new one. The footer
  says they were skipped.

## Review

### 1. Inventory

```bash
node <skill-dir>/scripts/inventory.mjs <repo-path> > <scratchpad>/loop-inventory.json
```

It finds triggers, drivers, governing docs, loop skills, agents, state files (size and growth),
the intent document, queue sharpness, and runs the cheap checks: repeated sentences, dead or moved
references, numbers that disagree, sentinels with entries after them, swallowed errors, single-OS
drivers. `concept` holds the evidence for step 6 (config file, Jev calls, verifier agents, kill
switch, caps, milestone tags). `runway` holds what could stall the loop and the recent record
commits. Treat all of it as evidence, not conclusions.

No trigger, no driver and no loop docs: there is no scheduled loop. Say so in three lines and stop.

**Done when:** the inventory JSON is in the scratchpad and you have read all of it.

### 2. Map one tick

Fill the eight stages of `references/tick-model.md` (trigger, wake, select, act, verify, gate,
record, re-arm or stop) with the project's real file names and numbers. A stage with two answers
is a finding; a stage with none is usually a worse one. Note which rungs of the empty-queue ladder
exist. Then write three lines:

- **The three questions**, each answered once: who owns "done", where state lives between ticks,
  do human gates block or log.
- **Runway:** what stops the loop first, a real stop or a stall, with file:line. Check the recent
  record commits (`runway.recentTicks`) against what the selection rule would have picked. Give a
  time or tick figure only when cadence, cap and queue length are all written down, and label it
  *estimate*.
- **Built vs declared:** one sentence on what runs today versus what the documents describe in the
  present tense but is only planned, simulated or dormant.

**Done when:** every stage has a file or is marked missing, and the three lines are written.

### 3. Audit

Walk `references/checklist.md`. Class each miss:

- **Invalid**: the loop does not do what its files say, or cannot.
- **Redundant**: the same rule in more than one file. Name the copy the loop loads.
- **Risk**: nothing is wrong yet, but the design lets it go wrong silently.

One row per finding: id, what, where (file:line), the exact fix. "Consider consolidating" is not a
fix. If the loop has a queue, list the ambiguous items (no acceptance line, or judgment words such
as *improve*, *look at*, *clean up*) by id and file:line, and hand them to `requeue`. Don't reword
them yourself.

**Done when:** every checklist item is a row, a pass, or marked not applicable.

### 4. Score

Use `references/scorecard.md`: ten dimensions, 0 to 5. For each, write the one-line reason first
(a file:line or a number from the project, then the finding ids), count the Invalid ids in it,
apply the ceiling, and only then write the number. The mean gives the health label.

**Done when:** every score obeys its reason's ceiling.

### 5. Prescribe

From `references/patterns.md`, recommend only what closes a finding or a gap from step 2, with its
cost. Three habits kept beat twelve written down.

**Done when:** each prescription names the finding it closes.

### 6. Compare with the loop concept

Mark each slot `c1` to `c26` of `references/loop-concept.md` present, partial, missing,
contradicted, or not applicable. Every slot that is not present gets a row. List every point where
a person must act today (start it, answer a gate, clarify an item, refill the queue, notice it is
stuck, decide it is done) and what would remove it. Then write the concept's missing rules as a
paste-ready block for the rules file the driver loads: every placeholder a real name, no line that
contradicts a rule already in that file or a recorded owner decision.

**Done when:** every non-present slot has a row and the paste block has no placeholder left.

### 7. Write the review

Fill `references/report-template.md` exactly. Save it to the scratchpad or the path the person
named, never into the target repo. Then give a terminal summary of eight lines or fewer: the loop
in one sentence, the health label and mean, findings by class, the first fix.

**Done when:** the review is saved and its footer receipt is filled in.

### 8. Apply, only when asked

Apply the Invalid and Redundant fixes you proposed: show the diff first, each class a separate
landing (its own batch).
Risk fixes and new patterns are separate decisions. They change how the loop behaves, and a loop's
behavior must never change as a side effect of being reviewed.

## Setup

When asked to set up, design or rebuild a loop, run review steps 1 and 2, then:

1. **Ask only what the files can't answer**, at most seven questions, each with the concept's
   default as your recommendation: where the roadmap and intent live, which command binds each
   beat of `references/wake-prompt.md`, which critique lens fits which kind of work, caps per item
   and per week, the improvement share, the escalation channel, and whether Jev is available
   (`jev doctor`). Accept "defaults" as an answer.
2. **Draft one diff** for this project's files: the loop file the wake runs (the rules file the
   driver loads, never a second copy), written from `references/wake-prompt.md` with bindings only;
   the project's long procedure goes in its own loop skill, which the loop file names. Add a
   `loop.config.json` (levels, caps, share, lenses, models, stops, halt file, channel), the
   role-to-agent mapping, and, if Jev is available, its calls at their fixed points, each with a
   fallback.
3. **Show it and wait.** Write it as one commit only after an explicit yes. Never write the
   scheduler or driver entry yourself: say which to use and why. Money and machines are the
   person's call.
4. **Review the result** with the review steps, so a new loop is scored like any other.

**Done when:** the committed loop has its own review.

## Judgment calls

- **The loaded copy is the real one.** When a rule sits in several files, keep it where the driver
  loads it and make the others one-line pointers.
- **A sentinel is current state, not history.** A stop rule that greps for `STATUS: COMPLETE` is
  broken now if the log continued past the marker. Rank it near the top.
- **Two drivers means no driver.** Don't pick the winner. Report that precedence is undefined and
  let the person choose.
- **No driver script is still a loop.** When the session following the rules is the driver, the
  scripts the rules tell it to run (`instructedScripts`) are its code.
- **No stop is a finding; no human is not.** Log-and-continue is a valid design if it has an
  asynchronous escalation channel and a kill switch. Check for those.
- **Continuous means never stalled, not never stopped.** A loop that reaches steady state and stops
  is healthy. One that always has work because a rule is always true is unbounded.
- **The loop reads intent; it never writes it.** Re-planning from intent is right only as gated
  proposals. A loop that accepts its own proposals writes its own mandate. Whether the intent is
  clear is `sharpen-intent`'s job.
- **The doer never moves the bar.** A loop that can edit an acceptance line to pass will. Rank it
  with self-approval.
- **Good, not just done, in proportion.** No challenge step converges on "done"; a challenge on
  every item never finishes. Look for one lens on standard items, one review per milestone, a
  written share and caps.
- **Jev advises; code decides.** A Jev call that lives only in a skill is a wish; one that replaces
  the verifier is a hole. It belongs in the driver or a hook, with a fallback and recorded
  outcomes.
- **Recorded owner decisions stand.** If the files say the owner refused, closed or limited
  something, mark that slot *not applicable — owner decision* with the file:line. Don't paste or
  prescribe against it.
- **Hard to draw is a finding.** If the diagram was hard to build from the files, say so once.

## Files

- `scripts/inventory.mjs`: discovery and cheap checks; `--self-test` runs it on `fixtures/`.
- `references/tick-model.md`: the eight stages, the empty-queue ladder, runway, the three questions.
- `references/checklist.md`: every check, why it matters unattended, and its class.
- `references/scorecard.md`: anchors, ceilings, health label, queue sharpness.
- `references/patterns.md`: prescriptions with their cost.
- `references/loop-concept.md`: the target loop, slots `c1` to `c26`, config, paste-ready rules.
- `references/wake-prompt.md`: the generic loop file setup fills in with a project's bindings.
- `references/report-template.md`: the review, exactly.
- `evals/gauntlet/`: the bar the review is graded against.

Sibling skills and hand-offs: `busy-office-mode`'s `references/loop-family.md`.

**Reply:** the review in `references/report-template.md`, saved outside the target repo, plus an
eight-line terminal summary; in setup mode, the diff and the questions first, and nothing written
before a yes.
