# The decision log

A JSON Lines file at `~/.claude/decision-log.jsonl` (or the user's own config folder, if it lives
elsewhere). It is private and local: never commit it, publish it, attach it to a report or send it
to any outside service, a second-opinion adapter (`decision#second-opinion`) included.

Working sessions append to it, following the rules the "How I work" section installs.
`automate-me` only reads it, through `scripts/decisions.mjs`. `scripts/backfill.mjs` prints
proposed lines from one past session; it never writes the log either.

## Every decision put to the user writes two lines

**First, the prediction.** Appended **before** the agent forms its recommendation or asks. A
fresh, cheap agent writes it. It gets only the kind, the question, the options, the user's "How I
work" section and that kind's past answers (`grep` by kind, never the whole log). It never sees the
working agent's reasoning, recommendation or work.

```json
{"ts": "2026-01-10T10:03:00Z", "type": "prediction", "id": "2026-01-10T10:03:00Z-dependency-bump",
 "kind": "dependency-bump", "question": "Bump the test runner from 3.1 to 3.2?",
 "prediction": "yes", "prediction_confidence": 0.9}
```

**Then, the decision.** Appended once the user answers, or once a settled decision has been
reported and the user could reverse it. It points at its prediction and holds none of its own.

```json
{"ts": "2026-01-10T10:04:00Z", "type": "decision", "kind": "dependency-bump",
 "question": "Bump the test runner from 3.1 to 3.2?", "options": ["yes", "no"],
 "prediction_id": "2026-01-10T10:03:00Z-dependency-bump",
 "recommendation": "yes", "confidence": 0.85,
 "evidence": {"ran": 2, "read": 1, "inferred": 0},
 "mode": "asked", "answer": "yes", "outcome": "accepted",
 "corrections": [{"kind": "noise", "note": "the question listed three unrelated options"}]}
```

| field | meaning |
|---|---|
| `kind` | a short, stable, generic slug for the class of decision (`dependency-bump`, `schema-change`, `release`). Reuse one before inventing one: learning is per kind. Case and spacing are ignored. |
| `id` / `prediction_id` | links the prediction to its decision; any string unique in the log, such as the prediction's `ts` plus the kind |
| `prediction`, `prediction_confidence` | prediction line only: the answer the fresh agent expects, and how sure it is (0–1) |
| `question`, `options` | as put to the user |
| `recommendation`, `confidence` | what the working agent recommended, and how sure it was (0–1) |
| `evidence` | counts of the facts behind the recommendation: **ran** (a tool printed it), **read** (`file:line`), **inferred** |
| `mode` | `asked` (the user chose) or `settled` (the agent chose and reported afterwards) |
| `answer` | what the user chose, or left standing |
| `outcome` | `accepted` (the recommendation stood) or `changed` (the user chose otherwise or reversed it) |
| `reverses` | reversal lines only: the `ts` of the settled decision the user overturned |
| `corrections` | the user's follow-up corrections, each `{kind, note}` |
| `repo` | required: the repository the decision is about, as its main checkout's directory name. A decision belongs to its context; `decisions.mjs` scores only the current repository's lines, and a line without `repo` is not scored |
| `source` | optional; written by `backfill.mjs`: the session id and the question header |

**Reversing a settled decision later.** Leave the original line alone. Append a new decision line
with the same kind and question, `mode: settled`, `outcome: changed`, the user's `answer`, and
`reverses` set to the original `ts`.

## A correction with no decision

```json
{"ts": "2026-01-10T11:30:00Z", "type": "correction", "kind": "false-alarm", "note": "reported a CI failure that was a stale cache"}
```

Use exactly these correction kinds:

| kind | what the user meant |
|---|---|
| `noise` | not needed, or too long |
| `unproven` | claimed without showing it |
| `obsolete` | true once, not now |
| `false-alarm` | the problem raised is not real |
| `incomplete` | called done with something missing |
| `inaction` | should have just done it, or asked sooner |

## Reserved kinds

The reserved kinds are listed in `decision#decide-at-the-right-level`; they never graduate,
whatever their record. Log its always-asked kinds, in its order, with exactly these slugs so
the reserve list catches them: `land-shared-branch`, `protected-file`, `irreversible`, `widen-access`.

`--reserve kindA,kindB` (or `--reserve=kindA,kindB`) adds the user's own. Nothing removes a kind.
Always add the principle's other every-case kinds: `remove-access`, `contract-change`,
`remove-core-operation`, `keys`, `license`, `pricing`, `new-direction`.
The script prints the list it used.

A user's own written standing yes (`decision#decide-at-the-right-level`) is not graduation: the
kind keeps its slug and stays on the reserve list, and each use is logged `mode: settled` with its
prediction.

## What the script counts

This section is the only place the graduation thresholds are written down.
Graduation covers the kinds the user decides. A technical choice (tool order, a script patch,
wording) settles at rung 3 of `decision#decide-at-the-right-level`; log it as `mode: settled` and
it counts like any other
settled decision if the user reverses it.

`node <skill-dir>/scripts/decisions.mjs [log] --reserve kindA,kindB` prints a `status` per kind.
Scores come from the **predictions**, not the recommendations, because a settled kind acts on the
prediction.

A decision is **scored** when all of these hold: it was asked and answered; its `prediction_id`
names a prediction line that sits **earlier** in the log, has the **same kind** (case and spacing
ignored) and an **earlier** `ts`; and no earlier decision already used that id. Anything else is
not scored: a prediction on the decision line itself, written or stamped later, reused, of another
kind, or missing (backfilled lines). A decision with no `ts`, or one that will not parse, is not
scored. An undated settled decision counts only if the user overturned it, and then sorts last.

**Known limit.** The log proves the prediction came before the decision line, not before the
question reached the user. Only the transcript shows that, and the script does not read transcripts.

- **`may-settle`**: at least **20** scored predictions, at least **95 %** equal to the answer
  (compared exactly), and **no reversal** in the kind's last **10** scored or settled decisions by
  `ts`. It may be *proposed* as "settle and report afterwards"; the user approves the move, the
  script never makes it.
- **`ask`**: anything else. A reversal is a scored prediction that missed, or a settled decision
  the user overturned (`mode: settled`, `outcome: changed`); an overturned settlement also counts
  as a miss in the 95 %. A reversal in the last 10 sends a settled kind back to `ask`: propose
  taking it off the settled list.
- **`reserved`**: on the reserve list. It never moves.

**Tripwire.** A prediction that only echoes the recommendation says nothing about the user. Per
kind the script prints `same_as_recommendation` (share of scored predictions equal to the
recommendation), `differ`, `correct_where_different`, and a `tripwire` line that says plainly when
the prediction has never differed. Such a kind graduated on the recommendation's record, not the
prediction's. `recommendation_correct` beside `correct` shows which of the two reads the user
better.

A correction kind gets `propose: true` once seen two or more times. Each becomes one operational
rule in the "How I work" section, written from its notes, not from its name.

## A scored example

From this plugin's own history, not from your user's log. 2026-12-22: three money-behaviour
questions went to the plugin's owner although two blind reviewers on different models had agreed and
named an opened standard. All three were predicted (3 of 3): the owner chose the recommended option
each time. The owner then decided that such a case is applied and reported, not asked (the blind
panel in `decision#decide-at-the-right-level`).

What it shows: the questions were not needed. What it does not show: it is far short of
`may-settle`, and a prediction that matched the recommendation every time is what the tripwire above
warns about. The panel rule rests on the owner's decision, not on this score.

A question the panel settles is logged `mode: settled`, so a reversal by the user counts against
its kind.

## Backfill from past sessions

`node <skill-dir>/scripts/backfill.mjs <session.jsonl> [--kind <slug>]` reads one transcript and
prints one proposed decision line per `AskUserQuestion` the user answered: question, options, the
option marked "(Recommended)" as `recommendation`, the answer, `mode: asked`, `prediction_id: null`.
With no prediction, these lines feed `recommendation_correct` and never graduation. `kind` is `null`
unless given; the user sets it per line, keeps what they want and appends it. `decisions.mjs` skips
a line with no kind as malformed. Question text and typed answers pass through verbatim, private
details included, so the user reviews them before appending.

## Calibration is not the user

How far to trust a source of confidence (a second-opinion verdict, a test suite that passed on a
broken build) describes the tool, not the user. Keep it out of this log and out of the user's
rules. If tracked at all, it lives in its own file and changes a source's weight, never what the
user is said to prefer.
