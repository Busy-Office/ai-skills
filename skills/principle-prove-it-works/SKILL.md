---
name: principle-prove-it-works
description: "Apply before saying done, passing on what a subagent reported, or recommending on a fact: grade each claim Ran, Read or Inferred, and re-run or reopen it before citing it. Not for plain answers."
disable-model-invocation: true
---

# Prove it works

**Apply when** you are about to say "done", repeat an agent's report, recommend on a fact, or
hand the user evidence.

**The rule.** Give every claim one grade:

| grade | meaning |
|---|---|
| **Ran** | a tool printed it in this session; you can point at the command and output |
| **Read** | you opened the exact line: a real `file:line`, or the library's own source |
| **Inferred** | everything else: memory, an agent's summary, an argument |

- **Old or borrowed proof is Inferred.** An agent's Ran claim, or your own from before the last
  edit, stays Inferred until you re-run it; a cited `file:line` until you open it. A claim that
  fails when re-run is a finding.
- **Decide only on Ran or Read.** If a decision rests on an Inferred fact, run or read it first, or
  report the fact as **unproven**.
- **Check the real output.** Run the feature path and read the actual value, not "it compiles"
  or a self-report. If the project has a verify skill (`make-verify-skill` builds one), run it on
  the real app. A green suite alone is not done.

**Why.** A report reads the same whether it is true or not. The grade shows how much weight each
sentence bears; re-running catches the report that describes the work it meant to do.

**The sign you skipped it.** A "done" with no output next to it; "the agent confirmed"; a
`file:line` nobody opened; a test run from before the last change.
