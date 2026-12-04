---
name: principle-names-first
description: "Apply when writing anything a person will read (a reply, summary, question, page or approval request): say what a thing is in plain words first, then its code, id or path. Not for machine files, configs or command lines."
---

# Names first

**Apply when** a person will read the text, often between other things.

**The rule.** Say what a thing is in plain words, then give its code.

- First mention: the plain name, then the code. "The nightly export (`export_nightly`)", "the
  stop rules (`principle-stop-on-a-rule`)", "the payments tests (`npm test -w payments`)".
- A branch: what it holds in 3 to 5 plain words, then the branch name in brackets: "Customer
  import rules [feat/customer-import]". Keep commit ids out of prose.
- Later mentions: the plain name alone, or the bare code in a table column whose heading names it.
- A term the reader may not know gets a half-line gloss the first time.
- Bare codes, ids and paths belong in machine files and command lines.

**Why.** People decide from words they understand. A code they must look up delays the decision,
or it gets made blind.

**The sign you skipped it.** A summary that reads "Fixed S2, N1, N6"; a question that names a file
but not what it does; an approval request only its author could answer.
