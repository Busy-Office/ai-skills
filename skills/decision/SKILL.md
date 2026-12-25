---
name: decision
description: "Use before asking the user or acting without asking, when agents or reviewers disagree, when a decision needs recording, or when rounds and retries need a stop rule. Who decides what, how a disagreement is settled, the append-only decisions.tsv, lean decision records, and which scope wins."
disable-model-invocation: true
---

# Decision

**Every decision has one owner, one settlement method and one record.** Find the owner, settle it
the cheapest way that holds, write it down once.

| part | read when |
|---|---|
| [decide-at-the-right-level](references/decide-at-the-right-level.md) | you are about to ask the user, or decide something they might expect to be asked |
| [stop-on-a-rule](references/stop-on-a-rule.md) | work runs in rounds or retries: gate and budget first, stop at the first rule that holds |
| [loop-and-panel](references/loop-and-panel.md) | a choice is not justified yet, or a consequential domain question needs a blind panel |
| [asking](references/asking.md) | a kind the user reserves, a standing yes, or batching questions |
| [records](references/records.md) | writing a `decisions.tsv` row or a decision record |
| [second-opinion](references/second-opinion.md) | an optional adapter could give a cheap typed verdict at a decision point |

## Who decides

| the decision | owner | then |
|---|---|---|
| a fact you can observe | nobody: run or read it | grade it (`principles-verify#prove-it-works`) |
| a reversible choice inside the task | the agent doing the work | list it where the user can reverse it |
| a choice between workers (a shared interface, an order, timing) | whoever coordinates the work | report it to the workers and the user |
| whether work passes its gate | a fresh reviewer, never the builder (`principles-verify#fresh-reviewer`) | the builder fixes; the reviewer re-judges |
| behaviour on a consequential domain question (money, posting, closing, access) | a blind panel with an opened standard, else the user | `loop-and-panel` |
| a reserved kind: landing, pushing, tags and releases, protected files, anything irreversible, wider or removed access, keys, licenses, pricing, a new direction | the user, or a standing yes within its words | one yes/no with a recommendation |

## Settling a disagreement

Use the first method that settles it, and record which one did:

1. **Verify:** run the check or read the line both sides argue about.
2. **Standard:** open and quote the law, standard or two vendors' documentation
   (`principles-control#standard-first`).
3. **Record:** the repository's own decision records or `decisions.tsv` already decided it.
4. **Blind panel:** two fresh reviewers on different model families, neither seeing the other.
5. **Owner's call:** the owner from the table decides and reports the reason.
6. **Ask:** the user gets one question, with both sides and your recommendation.

Never settle by averaging, by a vote of agents on one model, by the more confident voice, or by
whoever spoke last.

## Scope: which rule wins

1. **Hard safety walls and invariants:** what the repository or the user marks as never to be
   weakened (protected paths, sealed tests, money and access rules, the reserved kinds). Never
   weakened silently: a request in this session changes one only when it names the wall it changes
   and the user confirms it.
2. **The repository's own rules, playbooks and skills (local)**, such as its AGENTS.md and
   `.agents/local/`.
3. **The user's personal instructions (user-global)**, such as `~/.claude/CLAUDE.md`.
4. **This plugin's skills (global).**
5. **Defaults.**

A direct request in this session steers the task within 2 to 5. A personal preference never silently
overrides a repository's rule; when they conflict, follow the repository and say so. A local rule
that changes a global one names the rule it replaces. A local decision stays local; it becomes
global only when it names no project and passes review. A global skill never names a project's
paths, tables or people.

## Stop on a rule

Before round 1, write the gate and the budget: 3 rounds per batch if nobody set one, a cap on
agents and on wall-clock minutes for the run, and no more than 3 agents at once
(`principles-control#guard-the-machine`). Stop at done, plateau, budget, scope growth or a check
that cannot run, whichever comes first (`stop-on-a-rule`).

**Reply:** the decision in one line, its owner, the settlement method, and where it is recorded.
