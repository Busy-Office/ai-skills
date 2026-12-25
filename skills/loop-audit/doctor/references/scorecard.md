# Scorecard

Ten dimensions, each scored 0 to 5. Each score has a one-line reason that cites a file:line or a
number from the project; finding ids may follow but never stand alone. The score summarizes the
rows: a reader must be able to go from a score line to the rows behind it. Which checks belong to
which dimension is in `checklist.md`.

## Anchors

| score | meaning |
|---|---|
| **5** | every check in the dimension passes, with cited evidence |
| **4** | passes; at most one Risk, nothing Invalid |
| **3** | two or more Risks, nothing Invalid |
| **2** | one Invalid |
| **1** | two or more Invalid |
| **0** | the dimension has no mechanism at all: no verifier, no state file, no intent, no challenge step, no cap anywhere |

How to count:

- **The anchors are a ceiling.** A reason that cites one Invalid caps the score at 2; two or more
  cap it at 1. A reason and a score that disagree are a defect in the review. Write the reason
  first, then the number.
- **A Redundant finding counts as a Risk.** Two copies of a rule are a disagreement waiting to
  happen.
- **More than half the checks missing caps the score at 2**, even if each miss is only a Risk. A
  partial check counts as half missing.
- **A gap the loop documents and the owner accepted**, both cited, counts as a Risk, not an
  Invalid. Undocumented, or documented but never accepted, it stays Invalid.
- **No way to assess it from the files:** score it and write `NOT MEASURED — <why>`. Don't guess
  upward.

## Health label

From the mean of the ten scores:

| mean | label | for the reader |
|---|---|---|
| 4.0 or more | **fit** | run it; adopt the prescriptions at leisure |
| 3.0 to 3.9 | **watch** | safe to run; fix the Risks this month |
| 2.0 to 2.9 | **treat** | fix the Invalids before the next unattended tick |
| under 2.0 | **stop** | don't run it unattended until the Invalids are fixed |

A 0 in **safety** caps the label at **treat** whatever the mean. A loop with no kill switch and no
escalation channel is not fit because its documents are tidy.

## Queue sharpness

Only when the loop has a queue. Report two numbers and a list, and hand the list to `queue-and-intent#queue`;
rewording items is its job.

- **Stated acceptance:** the share of open items with an explicit acceptance line or exit test.
- **Ambiguous items:** the count of open items worded only as judgment (*improve, look at,
  consider, explore, clean up, review*) with nothing measurable.
- **The ambiguous items by id**, highest ranked first, at most ten, with file:line.

Sharpness feeds the purpose and reliability scores. It is not an eleventh dimension.
