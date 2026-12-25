# The review

Diagram first, then the score, then the rows. Prose outside tables, diagrams and code: **450
words at most for the whole review**. A reader who stops after the first screen has the tick, the
score and the first fix.

```markdown
# Loop review — <project>

<60 words at most: what fires it, how often, one tick in a sentence, how it stops.>

```mermaid
flowchart LR
  T["trigger<br/><the real thing: cron entry, /schedule, a person typing /loop>"] --> W["wake<br/><files read, with line counts>"]
  W --> S["select<br/><how the item is chosen>"]
  S --> A["act<br/><actor · level · tries ≤ N>"]
  A --> V["verify<br/><who · criteria file>"]
  V -. "fail, tries left" .-> A
  V --> G["gate<br/><block or log · gate file>"]
  G --> R["record<br/><state file · written last?>"]
  R --> X{"re-arm / stop<br/><stop conditions · kill switch>"}
  X -- re-arm --> T
```

| role | file | notes |
|---|---|---|
| trigger | | |
| driver | | a script, or *the Claude session, following <rules file>*, with the scripts it is told to run |
| rules loaded each tick | | |
| definition of done | | |
| human gates | | |
| state between ticks | | N lines · change over the last K commits (or *n/a, one commit*) |
| archive | | or *none* |
| kill switch | | or *none* |
| purpose document | | or *none* · named by the loaded rules? |
| roles: picker · clarifier · doer · verifier · planner | | one cell each, or *none* |
| challenge and bar | | or *none* |
| caps and levels | | or *none* |
| Second opinion | | or *not used* · called from the driver or a hook, or only from a skill? |

## Score

**Health: <fit | watch | treat | stop>** · mean <x.x> / 5 · scale: ten dimensions<; if the project gates on a loop-audit#doctor score: first-eight mean <y.y>, because the gate at <file:line> was set on the eight-dimension scale>
**Runway:** <what stops it first, a real stop or a stall, with file:line; ~N ticks or days (estimate) only if cadence, cap and queue are all written.>
**Built vs declared:** <one sentence.>

| dimension | score | why (a file:line or a number, then the finding ids) |
|---|---|---|
| correctness | n | |
| safety | n | |
| reliability | n | |
| cost | n | |
| maintainability | n | |
| understandability | n | |
| observability | n | |
| purpose | n | |
| improvement | n | |
| proportionality | n | |

<If there is a queue:> **Sharpness:** stated acceptance <p>% · ambiguous <n> items → `queue-and-intent#queue`: <ids, file:line>.

## Findings

### Invalid
| id | class | what | where | fix |
|---|---|---|---|---|
| I1 | invalid | | file:line | the exact edit |

### Redundant
| id | class | rule | copies | keep · replace the others with |
|---|---|---|---|---|
| R1 | redundant | | file:line · file:line | |

### Risk
| id | class | what can go wrong unattended | evidence | guard |
|---|---|---|---|---|
| K1 | risk | | file:line | |

## Prescriptions

| pattern | closes | cost |
|---|---|---|

## Against the loop concept

<One sentence: how much human input the loop needs today, in the unit that fits ("a person per
tick", "a person per gate", "a person to refill the queue"), and whether it makes work good or only
done.>

One row per slot `c1` to `c26` that is not present (present slots show in the scores):

| slot | today | where | target |
|---|---|---|---|
| c3 stops | missing / contradicted | file:line | |

| today the person must… | where | replace with |
|---|---|---|
| | file:line | |

Paste-ready for <the loaded rules file>, only what the loop lacks; a line that must replace an
existing one says *replaces <file:line>*:

```
When no roadmap item is unblocked:
1. …
```

## Do next

1. <the most severe Invalid, or why not>
2.
3.

---
<one line:> reviewed <date> at <sha> (line numbers as of this commit) · governing lines opened <n> of <total> (digest + <file sections>) · state files sampled, none read whole (or: read whole, all under 40 lines) · earlier reviews not opened · target repo untouched
```

## Filling it in

- **The diagram answers the three questions:** verify says who owns done, record says where state
  lives, gate says block or log. A stage that needs two labels is a Redundant or Invalid row, not a
  longer label.
- **A score reason cites evidence first:** a file:line or a number, then the finding ids. "I1, I2"
  alone is not a reason.
- **Ids are a letter and a number** (`I1`, `R2`, `K3`, no hyphen), and every row repeats its class
  word so it stands alone when quoted.
- **One finding, one row.** A finding that needs a paragraph is two findings, or its explanation
  goes in the fix cell as an exact edit.
- **An absence still has a location.** When a rule, guard or stop doesn't exist, `where` is the
  file:line where it should go: the loaded rules file's last line, the driver's stop check, the
  state file's header. "No file" and "nowhere" are not locations. This holds for every table with a
  `where` column, including the human-input table.
- **State the order.** If do-next item 1 is not the first Invalid row, or two Invalids compete, say
  why in one clause ("I5 makes zero ticks run; once it is fixed, I2 stops the loop after one tick").
- **Check the paste block before writing it.** Every name is real: files, the config file, the
  `HALT` path, the escalation channel (a command or a file, never "a notification"). A pasted line
  that contradicts a rule already in that file is a new Invalid, not a fix.
- **Omit empty classes** and empty optional sections; never write "none" for a class.
- **The footer is the receipt** that the review cost the project nothing.
