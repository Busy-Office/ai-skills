# Tidy

A periodic audit of the mounted knowledge repositories, monthly or before a release that leans on
them. It proposes one verdict per flagged card and edits nothing.

## Steps

1. **Measure:** `node <skill-dir>/scripts/kb.mjs tidy-scan` lists expired cards, cards over 50 lines,
   cards in one domain that share tags or title words, and every cited link.
   **Done when:** `problems` is empty, or each problem is a finding.
2. **Open the links** of flagged cards first, then the oldest. Dead, moved or changed so that it no
   longer supports the card → a finding. **Done when:** each flagged card's links are opened (Ran).
3. **Read the flagged cards** and give each one verdict. Shared tags are a hint, not proof: two cards
   overlap only when they answer the same question.

   | verdict | when | what the curator does |
   |---|---|---|
   | **keep** | current, supported and distinct | nothing |
   | **refresh** | expired, or a source changed | open the sources again, correct the card, new dates; T1 and T2 go back to review |
   | **split** | two ideas, or over the limit | one card per idea; the first keeps the id |
   | **merge** | two cards answer the same question | one card stays; the other is marked superseded by it |
   | **supersede** | the fact itself changed | a new card with a new id; the old one names it in `superseded_by` |

   **Done when:** every flagged card has a verdict and its proof.
4. **Apply on the user's yes,** through `manage-knowledge#capture`. Never delete a card or reuse an id:
   specs cite them.

**Reply:** counts (cards, expired, oversized, overlapping, dead links), a table of card, verdict and
proof, and what waits on the user.
