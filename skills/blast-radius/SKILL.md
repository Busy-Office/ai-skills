---
name: blast-radius
description: "Use for \"blast radius of X\", \"what could this break\", an untrusted diff, or a brief's claim about existing code. Finds what a change breaks outside its diff; proves by running code the one fact its safety rests on. Not for judging a diff against its goal (review)."
---

# Blast radius

Find what a change breaks somewhere else, before it ships. Use it before design as well: when a
brief claims something about existing code ("only the web view reads this field", "X already
handles Y"), treat the claim as a hypothesis, and let the list of real consumers shape the design.

Grep lists callers in a second. Your job is the breakage grep cannot see. Do not trust your own
writeup either: find the one or two facts everything rests on, and run code to prove them
(`principles-verify#prove-it-works`).

## How far a fact got

Push each fact the change's safety depends on as far down this table as is cheap, and say where it
stopped.

| level | what you have | grade |
|---|---|---|
| 1 | You said it. Worth nothing alone. | Inferred |
| 2 | You cited the line: a real `file:line`, or the library's own source. | Read |
| 3 | You traced the failure step by step and showed it cannot reach. | Inferred, argued |
| 4 | You ran it: a script or test calls the real code and fails loudly if you are wrong. | Ran |
| 5 | You reproduced it in the running application. | Ran |

Level 4 is usually one short script that imports the library the application ships and calls the
exact function in question. Below level 4, the fact is **unproven**.

## Steps

1. **Read the change.** The diff, the symbols it adds, changes and removes, and what now behaves
   differently, including what the diff does not spell out. `git log -p` and `git blame` on the
   touched lines show why they look the way they do.
   **Done when:** you can say in two sentences what changed, including the hidden part.
2. **Name the one fact.** Most risky-looking changes are safe because of one fact, such as "this
   only evicts entries that are already dead". If it holds, most risks clear together. Spend your
   time here, not on a long list of maybes.
   **Done when:** the fact is written down as one sentence.
3. **Look where grep stops.** Read the called library's source at its pinned version, plus any
   local patch. Work out timing: async order, teardown, the framework's lifecycle. Follow what a
   symbol search misses: returned JSON, a database column, a file another program reads, another
   language reading the same bytes, a feature flag, a config key, a consumer several hops away or
   in another repository.
   **Done when:** each of those paths is either followed or ruled out with the search that ruled it
   out.
4. **Weigh each risk honestly.** Give it a real likelihood and a real cost. Cite a real `file:line`;
   never invent a caller or an API. A search that found nothing is an answer, so name the search.
   A test the change leaves green is a risk in itself unless it would fail on the risk.
   **Done when:** confirmed risks and cleared items sit in separate lists.
5. **Prove the one fact.** Write a script or test that runs the real code, run it, and paste what it
   printed. Work on a copy or in the scratchpad unless the user wants the test kept.
   **Done when:** the printed output is in the writeup, or the fact is marked unproven.
6. **For a large or wide change**, get independent reads (`principles-verify#fresh-reviewer`) and merge
   their findings. A second opinion, if one is installed and allowed for the repository
   (`decision#second-opinion`), can answer a narrow question quickly.
   **Done when:** every independent read is merged, or the change was small enough for one.

Keep the writeup short, cite real code, and remove anything private before it goes anywhere public.

**Reply:** `references/report-template.md`, exactly: what it does, the one fact proven or marked
unproven, the risks, what was cleared, and what to run before it lands.

---

Adapted from pstack's `blast-radius` (MIT, © 2026 Lauren Tan; Claude Code port © 2026 Michael Denyer); see [NOTICE.md](../../NOTICE.md).
