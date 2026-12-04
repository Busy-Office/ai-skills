# Agent fit

Most cost problems are casting problems: the wrong actor, or one actor doing every part. For model
and effort per job and the brief each agent gets, see `deploy-agents`; this page judges what the
runs show.

## Routing table

| work | shape | route to | why |
|---|---|---|---|
| find code, sweep many files for a convention | wide read, narrow answer | a search subagent in a fresh context | the file dumps stay out of the caller; only the answer returns |
| mechanical edit with a stated rule (rename, format, codemod) | deterministic | a small fast model, or a script | reasoning buys nothing here |
| feature work against a written acceptance test | build and verify | the main actor, one context | it needs the thread of what it just changed |
| design, trade-off, a plan of unknown shape | judgment | the strongest model, once, with a written output | pay for reasoning where the reasoning is the output |
| review of code the loop just wrote | adversarial | a separate context (`principle-fresh-reviewer`) | a context confirms its own choices |
| research an outside API or library | wide read, many citations | a research subagent writing to a file | keeps the citations, drops the pages |
| anything with no acceptance test | not yet work | `requeue` | no actor converges on an unstated target |

## Personas

A persona is a role with its own input, output and refusal, not a tone. Four earn their place in an
engineering loop:

- **Planner:** turns an item into a task with an acceptance test and a file list. Refuses to edit
  code.
- **Builder:** makes the smallest change that passes, keeps existing tests green. Refuses to widen
  scope.
- **Verifier:** runs the acceptance test and reads the diff against the item. Refuses to fix; it
  reports. Its absence shows up as `reworkRate`.
- **Integrator:** decides what to keep, records the tick, and is the only one that commits.

A small loop may merge Planner into Builder. **Never merge Verifier into Builder.**

## What a summon costs

A fresh subagent pays full cache creation for a context it uses once. The caller's context is built
once and reused (a long session can run at a 0.98 cache hit rate). One measured session spent 60%
of its bill on 28 summons, about 309k each, while the main actor spent less across 737 turns.

- **The completion line is not the bill.** A reported `subagent_tokens` counts input and output;
  billable with cache creation has run about five times higher. Price fan-out from
  `perAgent[].avgTokensPerRun`.
- **Cheap questions do not need fresh contexts.** A summon that could have been a grep, a script or
  a check the caller could run pays ~300k to save a few thousand.

## Fan-out rules

- Fan out over **independent** parts (files, review axes, candidate approaches), never over steps of
  one chain.
- Every subagent gets the goal, the output shape and a budget. Without an output shape it returns
  prose the caller must re-read.
- Cap the crew per tick (`principle-guard-the-machine`). Unbounded fan-out is how `sidechainShare`
  passes 0.5 while commits stay flat.
- **Run the instrument before the reviewer.** If a script can fail the work (a word count, a missing
  section, a figure that disagrees with the collector), run it and fix what it finds before paying
  for a summon.
- Fan out when reading dominates (`toolCallsPerEdit` high), not when deciding does. One context, one
  pass, is right more often than it looks.

## Fix the seam before the roster

Across six projects measured in one window, the number of agents did not track rework: ten agents
and one agent both sat at 0.23, and a project with no agent definitions ran at 0.04. What tracked
was whether anything gated the work. The sample is small and `reworkRate` depends on commit-subject
habits, but it orders the advice: adding a persona to a loop that gates nothing moves cost around;
adding a gate is what moves rework.

## Price the roster before judging it

Read each `perAgent` row's cost per summon, model and tool mix together:

- A **verifier** whose tools are all Read and Grep and never run the test command is reviewing, not
  verifying. Say which you found.
- A **searcher** that costs as much per summon as the builder saves nothing: its brief is too wide or
  its output shape is missing.
- The **most expensive summon** gets one line of justification in the review.

## Reading the mix

- Strong model + `topTools` dominated by Read, Grep and Bash → **over-powered**; route the searching
  out.
- `subagentMix` empty + `toolCallsPerEdit` high → **unrouted**; the actor sweeps in the costly
  context.
- No reviewer agent, no separate verify session, and `reworkRate` above 0.25 → **no verifier
  exists**: agent fit 0, not 2.
