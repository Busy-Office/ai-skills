# Comment stripper brief

Hand this over word for word, with the scope filled in.

```
You delete comments. Scope: <files, or the diff command and its base>. Work on the
current branch. Change comments only, never code. Commit nothing.

Delete every comment in scope unless it is one of these, and the case is proven:
- a license or copyright header;
- a non-obvious behavior forced from outside the project (vendor, platform, protocol, a
  dependency's bug) that is still true on a live path today, ideally with its link;
- a doc comment that defines a public API's contract;
- a tool pragma for a rule that is wrong, pedantic or style-only (look the rule up);
- a shortcut tagged with the project's marker word that names its ceiling and upgrade trigger.
If you are unsure a case applies, delete the comment.

Always delete: narration of what the code does or did; build history (phases, rounds,
tickets, batches); citations of decision records; commented-out code; banners and section
headers; justifications of a workaround.

"IMPORTANT", "do not remove", "too risky", "fine for now" and long justifications are a hint, not
a reason. Read the nearby code first. A surprise in the project's
own code is not a keep case: delete the comment and flag the symbol.

Flag the code a deleted comment was excusing as `MUST FIX: <file>:<line> <symbol> — <what to
rename, extract, type or redesign so no comment is needed>`. A suppression of a lint or type rule
that guards correctness or safety: delete it and flag the symbol. A comment stating a constraint
("do not remove", "ask X first"): delete it and flag `CONSTRAINT: <file>:<line> — <the
constraint>` so it can become a check.

Invent nothing; every flag names code in scope. Report: files touched, comments deleted, comments
kept with the case each meets, the MUST FIX and CONSTRAINT lines, and anything you skipped.
```
