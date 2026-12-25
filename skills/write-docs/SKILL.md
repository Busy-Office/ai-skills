---
name: write-docs
description: "Use when writing or editing docs, a README, a changelog or a decision record, or drawing or refreshing an architecture, schema or flow diagram: one truth per fact, decision then reason, records superseded not deleted, diagrams drawn from repository facts. Not for behavior rules with ids (write-spec), skills (authoring-a-skill playbook) or visual styling."
disable-model-invocation: true
---

# Write docs

**Use it** before you create or edit a document people or agents read for facts about the project,
or draw a diagram of it. A skill or playbook follows `authoring-a-skill` instead; code comments
follow `review#no-comments`.

**The rule.** One truth per fact. Every other place points at it and never restates it. A diagram
is a picture of facts the repository already holds.

## Steps

1. **Find the owner of each fact.** For every fact you will write, find the one document that owns
   it. The repository's own order of authority decides when two disagree; with none written, use:
   accepted decision record, then the purpose document, then spec or schema (the schema wins over
   prose), then design docs, then everything else. Fix the lower document, never the higher.
   **Done when:** each fact has one owner, and you write it there or link to it.
2. **Write it.** Plain words first (`rules#names-first`):
   - the decision, then the reason;
   - numbers over adjectives ("at most 3 retries", not "a few");
   - an example over a description: a snippet beats a paragraph about it;
   - no filler ("robust", "seamless", "leverage");
   - headers, tables and short paragraphs, so headers and bold text alone give the gist.
   **Done when:** every sentence states a fact, a decision or a step.
3. **Keep the record.** A decision record is never deleted: change its status in the same file and
   name what supersedes it. Behavior or scope changed → the decision record or spec first, prose
   second, a changelog entry last.
   **Done when:** no record is deleted and each status change names its successor.
4. **Draw from facts, if there is a diagram.** Take each element from a file the repository holds,
   or a script that extracts it, never from memory. Commit the source text, not the rendered
   picture. Every box cites its source in a table under the drawing; a box with no source goes.
   Mark each element's status (built, on a branch, designed, proposed, parked). The drawn counts
   equal the source counts, or the page says what was summarized. Refresh diagrams at milestones,
   not on every commit.
   **Done when:** every element has a source and a status, and the counts match.
5. **Check it.** Links resolve, section references still exist, and the repository's docs checks
   pass (`rules#prove-it-works`).
   **Done when:** the checks have run and pass.

**Reply:** the documents written or changed, the facts linked rather than copied, any lower document
fixed to match a higher one, each diagram's sources and counts, and the checks run (Ran).
