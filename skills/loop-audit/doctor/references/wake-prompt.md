# The wake-prompt skeleton

The prompt a scheduled wake runs (a project's `loop.md` or the rules file its driver loads) is the
same in every project except its bindings. Copy the block below, fill every `<slot>` with the
project's own command or file, and keep it near 40 lines. The beats come from `loop-tick` and the
rules from the principles each beat names: name them, never restate them. The project's long
procedure (how it builds, tests and lands) lives in its own loop skill, which the prompt names
once. Setup fills it in; review checks it against `loop-concept.md`.

```
# Loop wake: <project>

Start from nothing: read this file and <resume state>, nothing else.
Procedure: <the project's loop skill>. Beats: busy-office-mode's loop-tick.

1. GUARD: code decides, not judgment. <stop file> present, or <failures
   in a row> reached → halt. <budget> spent, <disk floor> crossed, or the
   repo is not clean → hold. Otherwise work. Run: <guard command>.
2. PICK: from <queue>, ranked against <purpose>. Batch up to 3 items with
   no overlapping paths. An item with no pass/fail check goes back to be
   sharpened (queue-and-intent#queue), not built. Run: <pick command>.
3. DO: each item in its own worktree, one builder per item, through
   <playbook>. Stop on a rule (decision#stop-on-a-rule). Run: <do command>.
4. VERIFY: an agent that did none of the work (principles-verify#fresh-reviewer);
   default FAIL; evidence only. Run: <verify command>.
5. GATE: reversible and checked → lands. A reserved kind waits as one
   logged yes/no in <gate log>. The loop never approves its own gate.
6. LAND AND RECORD: one land at a time; rebase the next. One line in
   <record>, written last. One digest to <channel>: landed, waiting,
   blocked. Run: <land command>.
7. RE-ARM: sooner while work is in flight, later when idle, never when
   halted. Two failures in a row pause. Empty queue: review <purpose>;
   propose, but never start your own proposal in the same wake; then
   idle or steady-state. Run: <re-arm command>.

Reserved kinds (asked as decision#decide-at-the-right-level says): <list>.
Never: <never-list>.
```

## Bindings

Setup asks for this table once, then copies each command into its slot. A beat with no command
takes the fallback and says so in the digest.

| beat | this project's command or file | fallback |
|---|---|---|
| GUARD | `<guard command>`; `<stop file>`, `<budget>`, `<failures in a row>`, `<disk floor>` | the checks done by hand, in that order; any doubt is hold |
| PICK | `<queue>`, `<purpose>`, `<pick command>` | the first unblocked item with a pass/fail check |
| DO | `<playbook>`, `<do command>` | `busy-office-mode`'s playbook for the item's kind |
| VERIFY | `<verify command>` | a fresh agent given the item and its check, not the builder's verdict |
| GATE | `<gate log>` | a file the owner reads; nothing reserved lands |
| LAND AND RECORD | `<land command>`, `<record>`, `<channel>` | one commit per item; the record line in the commit |
| RE-ARM | `<re-arm command>` | the scheduler's fixed cadence; the stop file halts it |

## Reserved kinds

`decision#decide-at-the-right-level` owns the list. Copy its reserved kinds into the slot and add
the project's own (money, contract, a protected path). Never shorten its list.

## Never-list

What this loop may never do, even when a beat seems to allow it: the project's protected paths,
pushing or tagging, editing its own purpose, queue acceptance lines or gate answers, installing a
scheduler or background job. `principles-control#guard-the-machine` sets the agent and suite limits.

## What stays out of the prompt

- The project's procedure, its commands' flags, its land check steps: in its loop skill.
- Numbers that change (cadence, caps, models): in the loop's config file; the prompt names the file.
- History and status: in the resume state and the record. The prompt holds rules only.
