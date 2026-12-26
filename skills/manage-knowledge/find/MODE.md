# Find

Two hops: the script reads the indexes, you open one to three cards. Never read a whole knowledge
repository, and never open cards to browse.

## Steps

1. **Ask narrowly.** From the project's root:

       node <skill-dir>/scripts/kb.mjs find --q "three-way match" [--domain accounting] [--kind pitfall] [--scope jurisdiction:TH]

   Kinds: flow, rule, practice, pitfall. A scope also returns universal cards, after the specific ones.
   **Done when:** you have hits, or an empty list with no `problems`.
2. **Read the result before the card.** `trust` is the level to act on; `downgraded` says why it is
   lower than the card states. An entry in `problems` means a repository could not be searched, which
   is not the same as "nothing known": say so, and see `manage-knowledge#repos`.
3. **Open the hits that fit,** at most three, and use only the parts that match your scope, version and
   dates. **Done when:** each card you use is read in full.
4. **Act by level** (the table in `SKILL.md`). For T3 and T4, open the primary sources now
   (`rules#standard-first`). **Done when:** nothing you settle rests on T3 or T4 alone.
5. **Nothing fits → search the primary sources yourself.** Tell the user the gap is worth a card; do
   not write one here.

**Cite** a card as `<repository>/<card id>` with its level and the primary source you relied on, for
example `main-knowledge/ACC-FLOW-001 (T2; vendor docs, 3-way matching)`.

**Reply:** the cards used, each with its level and what it settled; the ones lowered and why; what you
checked live; and any problem or gap.
