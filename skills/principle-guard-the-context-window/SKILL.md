---
name: principle-guard-the-context-window
description: "Apply when a task means reading a lot (a search across many files, long logs, transcripts, a big diff) or the session runs long: bulk reading goes to a subagent or script; keep the summary. Not for reading one known short file."
disable-model-invocation: true
---

# Guard the context window

**Apply when** an answer needs a sweep of many files, a long log or transcript, or large outputs
compared, or the session runs long.

**The rule.**

- **Bulk reading happens elsewhere:** a subagent (a cheap search agent) or a script that
  prints a digest. The main context keeps the conclusion and its source.
- **Read only what you need:** a header, the first and last screen, a range.
- **Batch reads:** several ranges per command. Cost is context times turns.
- **Brief helpers with paths**, not pasted contents.
- **Transcripts: this project's only.** Session transcripts live in
  `~/.claude/projects/<working directory, every non-alphanumeric character replaced by ->/*.jsonl`,
  plus the same folder for each of the project's worktrees. Read the current project's unless the
  user asks for more; never another project's, which holds unrelated private work.
- **Before a long session runs out,** save its state to a file (the `pause-safely` playbook).

**Why.** Every token in the main context is paid again on each later turn, and attention thins as
it grows. A dump costs until the session ends.

**The sign you skipped it.** A 2,000-line file read to find one function; a whole test log pasted
into the reply; the same file opened four times.
