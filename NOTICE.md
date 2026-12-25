# NOTICE

The `busy-office` plugin is MIT licensed ([LICENSE](LICENSE), © 2026 Busy Office). Three of its skills
are adapted from MIT-licensed upstream work. Their copyright and permission notice is in
[LICENSES/pstack-MIT.txt](LICENSES/pstack-MIT.txt) and applies to those skills' upstream parts.

| skill in this plugin | upstream | copyright | license |
|---|---|---|---|
| `skills/user-prefs/` (named `skills/automate-me/` before 0.40.0) | `automate-me` from pstack ([cursor/plugins](https://github.com/cursor/plugins)), as ported to Claude Code by [pstack-claude](https://github.com/michael-denyer/pstack-claude) v0.9.90 | © 2026 Lauren Tan (pstack); © 2026 Michael Denyer (the port's changes) | MIT, [LICENSES/pstack-MIT.txt](LICENSES/pstack-MIT.txt) |
| `skills/correct/` | `correct` from the same source | © 2026 Lauren Tan; © 2026 Michael Denyer | MIT, [LICENSES/pstack-MIT.txt](LICENSES/pstack-MIT.txt) |
| `skills/blast-radius/` | `blast-radius` from the same source | © 2026 Lauren Tan; © 2026 Michael Denyer | MIT, [LICENSES/pstack-MIT.txt](LICENSES/pstack-MIT.txt) |

The three skills were rewritten for this plugin rather than copied: dependencies on other pstack
skills and pstack tooling were removed, and Claude Code subagents and this plugin's own `jev` skill
stand in where a step needed them. `automate-me` writes a section of the user's global
`~/.claude/CLAUDE.md` instead of a personal skill, and adds a local decision log with
`scripts/decisions.mjs`. Busy Office's changes and additions are © 2026 Busy Office under the
plugin's MIT license.

## The plugin's shape (0.17.0)

`skills/busy-office-mode/` (a mode skill routing to playbooks kept as plain files), the
`skills/principle-*/` skills ("Apply when…", the rule, why) and the `how` and `why` investigation
skills follow the structure of pstack's `poteto-mode`, `principle-*`, `how` and `why` (© 2026 Lauren
Tan, MIT, [LICENSES/pstack-MIT.txt](LICENSES/pstack-MIT.txt)), as seen in its Claude Code port
[ahmedbenaw/pstack](https://github.com/ahmedbenaw/pstack). Several names come from pstack: the
playbooks `feature`, `bug-fix`, `investigation`, `session-pickup`, `pause-safely` and
`figure-it-out`, and the principles `prove-it-works`, `encode-lessons-in-structure`,
`subtract-before-you-add` and `guard-the-context-window`; in 0.22.0, the playbook `prototype`, the
principles `fix-root-causes`, `attack-the-premise` and `make-operations-idempotent`, the name
`test-behavior-not-implementation`,
`skills/busy-office-mode/scripts/check-playbooks.mjs`, adapted from pstack's script of that name;
`skills/no-comments/`, adapted from pstack's `no-comments` skill and its `comment-sicko` agent's
keep list; `skills/make-verify-skill/`, adapted from `create-verification-skill` and
`maintain-verification-skill`; the principles `explain-the-number` (with `benchmark-checklist`),
`model-the-domain` and `boundary-discipline`; the playbooks `authoring-a-skill` and `perf-issue` (with its order of cheaper fixes); the router's entry
test and startup context, after `poteto-mode`'s session-start hook; the `review` challenge mode,
after `interrogate`; and the `deploy-agents` fan-out rules, after `swarm`. The text, the steps and the other
playbooks and principles were written for this plugin; `pause-safely` follows pstack's steps most
closely. The mode's rule that a skipped step stays listed as `skip: <reason>` follows `poteto-mode` too.

Layout since 0.40.0: the principle skills are rule files in `skills/principles-*/references/` and
`skills/decision/references/`; `how` and `why` are the two modes of `skills/understand/`; the
`no-comments` text is `skills/review/references/no-comments.md` and its keep list
`skills/review/references/stripper.md`; the `deploy-agents` text is `skills/orchestrate/agents/`.
The credits above follow that text to its new place. The plugin's own `jev` skill named above now
ships as the optional companion plugin in `plugins/busy-office-jev/`.
In 0.40.0 five skills were renamed for what they do, credits unchanged: `automate-me` is now
`skills/user-prefs/` (upstream pstack's `automate-me`, MIT, as credited above), `make-verify-skill` is
`skills/app-verify/` (adapted from pstack's `create-verification-skill` and
`maintain-verification-skill`), `calibrate-skills` is `skills/tidy-skills/`, `solo-flow` is
`skills/branch-and-land/`; `queue-and-intent` is `skills/backlog/`.

## Ideas credited, no text copied (0.23.0)

`skills/retro/` takes its idea, a `/retro` command that learns from the work just done, from
aihero.dev's `/retro`. No text, steps or code were copied; the skill was written for
this plugin.
