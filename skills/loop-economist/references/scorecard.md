# Scorecard

Score the **runs**, not the design. Each dimension gets 0–5 and a one-line reason that cites a
metric or a session id. A reason with no number has not earned its score.

## Anchors

| score | meaning |
|---|---|
| **5** | in band, and held across the whole window |
| **4** | in band, with one session or one file as the exception |
| **3** | mixed: in band on average, out of band on about a third of the runs |
| **2** | out of band, cause identified |
| **1** | out of band with a second cause compounding it (rework *and* thrash) |
| **0** | the mechanism does not exist (no verifier ran, nothing shipped, no records) |

Missing evidence is not bad evidence: write `NOT MEASURED — <why>` and leave the dimension out of
the mean. Never score up on absence.

## Dimensions

| dimension | question | main evidence |
|---|---|---|
| **effectiveness** | did the runs ship kept change? | `commits`, `doneItems` movement, `zeroCommitSessions` |
| **efficiency** | what did one unit of change cost? | `tokensPerShippingCommit`, `toolCallsPerEdit`, `minutesTotal` |
| **budget** | is the spend controlled and cached? | `billableTokens` for the window, `cacheHitRate`, `sidechainShare`, any cap in the loop's rules |
| **plan quality** | was the work a task before it started? | acceptance-test share, `vagueItems`, thrash on vague items |
| **agent fit** | right actor for the shape of the work? | `modelMix`, `subagentMix`, `topTools` against `agent-fit.md` |
| **convergence** | does one run reach done and stay done? | `reworkRate`, `thrashSessions`, `churnFiles`, `toolErrorRate` |

Autonomy load (`humanTurnsPerSession`, `interrupts`) is a headline number and a cap, not a seventh
dimension.

## Verdict

Take the mean of the scored dimensions and show the arithmetic.

| mean | verdict | meaning |
|---|---|---|
| ≥ 4.0 | **compounding** | pays for itself; spend the advice on scale |
| 3.0 – 3.9 | **productive** | works, with a known leak; fix the lowest dimension first |
| 2.0 – 2.9 | **expensive** | ships, but unit cost or rework makes it a bad trade today |
| < 2.0 | **spinning** | spends without keeping change; re-plan the input before another tick |

Then apply the caps, and name all three whether they bind or not:

- **Nothing shipped** (`effectiveness` = 0) caps at **spinning**.
- **`humanTurnsPerSession` above 3** caps at **productive**.
- **`reworkRate` above 0.4** caps at **expensive**.

## Writing a score

Write the reason with its number first, check it against the anchors, then write the digit. A score
that disagrees with its reason is a defect in the review.
