---
name: tidy-skills
description: "Use to review a whole skill library: \"tidy the skills\", \"calibrate the skills\", \"which skills are unused\", \"do these skills overlap\", before releasing the library, or after five accepted retro edits. Measures usage, size, collisions and duplicate rules, then proposes one verdict per skill. Not for writing or fixing one skill."
disable-model-invocation: true
---

# Tidy skills

Measures a skill library as a whole and proposes one verdict per skill. It never edits a skill;
every verdict waits for the user's yes, then [references/safe-refactor.md](references/safe-refactor.md)
applies it.

## Steps

1. **Measure** each input as a number or a shown example, graded (`rules#prove-it-works`).
   **Done when:** every skill has every input.

   | input | how |
   |---|---|
   | **uses** | this project's transcripts only (`rules#guard-the-context-window`). Count Skill calls, slash commands, and Read calls that open a file under `skills/<name>/` or `.agents/vendor/` (below): a run-by-hand skill is used by being read, so Skill calls alone report it as 0 |
   | **size** | description words and characters (the startup budget), `SKILL.md` lines, and what the library adds to every session's start (`check-tooling#cost`, its `weight.mjs`) |
   | **shape** | whether it states when it applies, a Done when per step, its hard stops, and a refusal or bar test |
   | **trigger collisions** | at most 3 should-fire and should-not-fire prompts per skill per round, kept with its evals, each in a fresh headless session from a scratch directory; two skills firing, or the wrong one, is a collision |
   | **duplicate rules** | the same rule in two skills or in two loaded files; quote both |
   | **layer fit** | `grep -n '<name>' <index>` on the router's skills table: one layer, matching what its body does |
   | **global vs local** | a rule in `.agents/local/` that repeats one in `.agents/vendor/working-rules.md`, two local or vendored playbooks whose `when:` lines overlap, and promoted rows in `.agents/local/feedback.jsonl` with `recurred: true` (`lessons-learned#feedback-ledger`) |
   | **churn** | `git log --oneline -- <skills dir>/<name>` and the `lessons-learned` proposals touching it |

   ```bash
   grep -rohE '"name":"Skill","input":\{"skill":"[^"]+"|<command-name>/[^<]+|"name":"Read","input":\{"file_path":"[^"]*/(skills/[^/"]+/|\.agents/vendor/[^"]+)' <dir> \
     | sed -E 's#.*"skill":"(busy-office:)?([^"#]+).*#\2#; s#<command-name>/(busy-office:)?([^ ]+).*#\2#; s#.*/skills/([^/"]+)/$#\1#; s#.*\.agents/vendor/#vendor:#' \
     | sort | uniq -c | sort -rn                      # uses per skill, subagents included
   find <dir> -maxdepth 1 -name '*.jsonl' | wc -l   # sessions: top-level transcripts only
   ```

2. **Judge.** One verdict per skill, with its proof. **Done when:** every skill has both.

   | verdict | proof |
   |---|---|
   | **keep** | used, no collision, no duplicate |
   | **tighten description** | its length, or the prompts that fire it wrongly |
   | **firm up** | the missing part quoted: no Apply when, no Done when, no hard stop, or no refusal or bar test |
   | **split to references** | `SKILL.md` over about 80 lines, with the detail that belongs in `references/` named |
   | **dissolve into check** | a prose rule a lint, type or gate can enforce outright, and that check sketched (`fix-for-good`) |
   | **move layer** | the index row it sits in and the one it belongs in |
   | **merge into X** | both copies quoted, or the prompts that fire both |
   | **split** | two unrelated trigger sets in one description, both used |
   | **delete** | "0 uses in N sessions", nothing names it, and it is not rare-critical |

   **Rare-critical shield.** A skill for security, migrations or recovery (`check-security`, a migration or
   restore skill, a rollback playbook) is tagged `rare-critical (keep opt-in)`: it is needed seldom
   and badly. Low or zero use never earns it a delete; only a merge that keeps its rules does.

3. **Propose.** At most five changes this round (`decide#stop-on-a-rule`); the rest wait. Ask
   about each merge, split, dissolve and delete on its own (`decide#decide-at-the-right-level`).
   **Done when:** each change has its exact edit and a yes/no.
4. **Baseline.** Run the library's checks and trigger prompts now, so whoever applies a yes reruns
   them and compares; a trigger that moves is a finding. **Done when:** the results are in the reply.

Measure only the user's own library. Trigger prompts never run inside the project, so they add no
transcripts to the count.

**Reply:** a table of skill · uses (in N sessions) · lines · description words · collisions ·
verdict · proof; the global-vs-local findings; the baseline results; up to five proposed changes,
one yes/no each; the verdicts left for a later round.
