# Capture

Curator only: the mount's `access` is `curator`, and you are not building a product slice. Work on a
branch of the knowledge repository.

## Steps

1. **Look first** (`manage-knowledge#find`). A card covers it → correct that card. **Done when:** no
   existing card says the same thing.
2. **Open the sources yourself.** Official docs, repositories, laws or standards; two unrelated vendors
   when you aim for T2, the primary text with its section for T1. A summary or a search snippet is not a
   source. Register each page in `sources.jsonl`: vendor, type, version, URL, license, date opened.
   **Done when:** you have read every page the card cites.
3. **Write one card per idea,** `domains/<domain>/<kind>/<slug>.md`, next free id. Aim for 35 to 50 lines;
   65 is the limit, then split it.
   - Facts in your own words; no quote over 25 words, no commands, comments or opinions.
   - Every claim is on a cited page. Your own example or check says so by sitting under Verify, or is
     named to the reviewer.
   - Edge cases that surprise people, not textbook basics.
   - No product, customer or project name. No source states a start date → `effective_from: undated`.
4. **Label it honestly.** `written_by_family` is your model family; `trust` is T3 with an official
   source, else T4. A writer never sets T1 or T2. **Done when:** the card is linked from its `_map.md`.
5. **Validate** with this skill's validator:

       node <skill-dir>/scripts/validate.mjs --rebuild-index --root <knowledge repository>
       node <skill-dir>/scripts/validate.mjs --check --root <knowledge repository>

   It checks private names only with a deny list (`--deny-file`, or the repository's own
   `.agents/local/privacy-deny.txt`); its last lines say when it had none. **Done when:** it passes (Ran).
6. **Ask for T1 or T2** only when the sources allow it. A fresh reviewer on another model family
   (`rules#fresh-reviewer`) opens each cited page and answers four questions: does each page state the
   claim, are the sources truly unrelated, are scope and dates honest, and is anything critical missing?
   All four yes → set `trust` and `reviewed_by_family` to the reviewer's verdict and family, then run
   step 5 again. Changing a T1 or T2 card's meaning puts it back to T3 until it is reviewed again.
   **Done when:** the verdict is recorded, or the card stays at T3.
7. **Commit** on the branch. Publishing the repository is the user's decision.

**Reply:** each card with its id, level and sources opened; the validator's result (Ran); the reviewer's
family and verdict; and any claim that is your own reasoning.
