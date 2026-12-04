# Ranking

Rank against the project's intent document, not against taste. With no intent document, say so
before ranking: an order with no purpose behind it is only a shuffle.

## The five factors, in order

Order beats weighting. When two factors disagree, the higher one wins, and the item's reason says
so.

1. **Unblocks.** How many open items or people this frees. An item three others wait on outranks
   one nothing waits on, even if the second is worth more alone. Name the items it frees so the
   count can be checked.
2. **Intent.** Point at the sentence of intent the item serves. An item that serves none is a
   deletion candidate, not a low rank.
3. **Readiness.** Is it a task: acceptance test stated, files known, no open decision inside? An
   unready item cannot hold a high rank until it is sharpened (`sharpening.md`).
4. **Decay.** Does waiting make it worse? A migration before more code lands on the old shape, a
   security or data-loss exposure, a fixed external date.
5. **Cost.** Effort and risk. It breaks ties and never beats the four above. Small is a reason to
   prefer an item over an equal one, not to do it first.

## Lanes

Each ranked item gets an actor and a lane.

| lane | meaning | what happens to it |
|---|---|---|
| **loop** | the loop can finish it unattended | stays in the queue in rank order |
| **loop, subloop** | the approach is uncertain; needs rounds of try, verify, adjust | stays, budgeted as several attempts (`principle-stop-on-a-rule`) |
| **loop, gauntlet** | several plausible approaches, and a wrong pick is costly | stays; write the bar before the attempts run |
| **human** | needs a credential, an account, a decision or a signature | leaves the queue for a gate list, with the exact ask |
| **blocked** | waits on something named | leaves the queue with its blocker; an unnamed blocker is itself the item |

Human items mixed into the loop's lane stall it on work it cannot do. Splitting the lanes is often
the whole fix.

## Hygiene, before ranking

- **Duplicate.** The same item in two files. Keep the copy in the file the loop reads; turn the
  other into a pointer.
- **Contradiction.** Done in one file, open in another. Decide from the repository (code, commit,
  test), not from the newest file, and name the evidence.
- **Ghost.** Traces to no intent, or its object no longer exists in the code. Propose deletion with
  that evidence.
- **Stale.** Open a long time and never attempted. State the age. Old and still right is fine.

## The output is a proposal

Each position carries its reason, and a person or a gate accepts it. Rewriting the queue file is a
separate step someone asks for, never a side effect of ranking.
