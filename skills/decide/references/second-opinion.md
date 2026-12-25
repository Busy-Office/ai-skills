# Second opinion: the optional adapter

Detail for the `decide` skill. A second opinion is a cheap, typed verdict from another model at a
fixed decision point. Every busy-office skill works fully without one; when one is installed, a
skill may ask it. **It advises; the rules decide.**

## The contract

An adapter is any installed tool that passes its own health check and answers these judgments,
each with a typed answer, its reasons, and the model that answered:

| judgment | asked by | given | answers |
|---|---|---|---|
| `health` | a loop setup, before relying on it | nothing | set up, or what is missing |
| `completion` | `review`, `prevent-repeats`, a stop rule's "done?" | the goal, the gate output, the diff summary | PASS, REVIEW or FAIL; claim outruns evidence |
| `rules-check` | `review`, a loop after the doer | the diff summary, the key files, one rule per question | complies, violates, not enough evidence |
| `choice` | the decide loop, a goal run | a framed question with its options | an option and its confidence |
| `pick`, `item-check` | a loop tick | the queue items and the intent | the next item; clear, needs clarifying or needs a person |
| `progress` | an inner loop, after each try | the measurements so far | improved, plateau or worse |
| `tool-guard` | a loop's pre-tool-use hook | the pending command | allow, confirm, review or deny |
| `slice-check`, `critique-check` | a loop's planner and milestone review | a proposed item or critique and the intent | the clause it serves, or nothing |
| `injection` | untrusted input feeding a roadmap or prompt | the input | risk, severity; allow, review or block |
| `outcome` | the loop, when the ground truth arrives | the run id and what really happened | recorded |

## Rules

- **Optional.** No adapter, or a failing health check → skip it, say "no second opinion" in the
  reply, and fall back to the skill's own step. Never block on one, never install one unasked.
- **Advises only.** A verdict never overrides a stop rule, a gate or a reviewer
  (`stop-on-a-rule`). One that disagrees or is unsure is not a reason to ask the user: it names what
  the next round must find (`decide-at-the-right-level`).
- **Recorded.** Log the judgment, the verdict, the adapter and the model beside the decision.
- **Same family counts as same family.** A verdict from the writer's model family is a same-family
  review (`review`'s Boundaries).
- **Data stays allowed.** Send only what the repository lets the adapter send. An adapter that
  calls an outside service is allowed per repository by the user, and never gets the user's
  private decision log.

## Adapters

- **busy-office-jev**, an optional companion plugin in this marketplace. Its `jev` command answers
  these judgments through jev-ai.pro, once the user installs it
  (`/plugin install busy-office-jev@busy-office-ai-skills`), enters an API key and allows the
  repository. Its own skill lists the exact commands. The core plugin never depends on it.
