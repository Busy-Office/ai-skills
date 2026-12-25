# busy-office-jev

An optional companion to the [`busy-office`](../../README.md) plugin: the `jev` skill and command,
a fast typed second opinion (PASS / REVIEW / FAIL) from jev-ai.pro at a decision point. It answers
the second-opinion judgments that busy-office skills may ask for
([the contract](../../skills/decision/references/second-opinion.md)). busy-office works fully
without it. MIT licensed ([LICENSE](LICENSE)).

## Install

```
/plugin marketplace add Busy-Office/ai-skills
/plugin install busy-office-jev@busy-office-ai-skills
```

## Setup

`jev` asks a fast outside model typed questions (yes/no, a choice, a score) and turns the answers
into PASS, REVIEW or FAIL with an action. It recommends; the agent decides. The commands and judges
are in [the skill](skills/jev/SKILL.md); the design and file formats are in
[`docs/jev-design.md`](docs/jev-design.md).

Installing the plugin asks three questions. Change them later with
`/plugin configure busy-office-jev`, then start a new session.

| setting | default | effect |
|---|---|---|
| jev-ai.pro API key | empty | Kept in the system credential store; a startup hook copies it to `~/.config/jev/secrets.env`. Empty: busy-office works as before, and the session says jev is not set up. |
| Add jev to your Terminal | on | Links `~/.local/bin/jev` to the plugin and keeps it current after updates. Never replaces a file it did not make. |
| Allow all repos to send to Jev | off | Every repository may send, except those blocked with `jev deny`. Same as `jev allow --all`. |

Unless you allowed all repositories, run `jev allow` in a Terminal inside each repository that may
send. It refuses to run from an agent, shows what goes where, and asks. `jev deny` takes it back;
`jev doctor` checks the setup. Needs Node 22+, macOS or Linux, and Claude Code.

**What leaves your machine:** the state, evidence and questions of the calls you allow, sent to
jev-ai.pro (an independent reseller of TypeSafe's Jev, which may fall back to OpenRouter and keep
run history). `jev web` also sends its question to a search provider. The guards stop mistakes,
not a determined agent: anything running as you can read the key file.

**Files**, all in your home folder (folders 0700, files 0600), so they survive plugin updates:

| file | holds |
|---|---|
| `~/.config/jev/secrets.env` | the API key (`jev forget` deletes it) |
| `~/.config/jev/projects.json` | which repositories may send, and how |
| `~/.local/state/jev/audit/<project>/<YYYY-MM>.jsonl` | one line per call and per outcome; never the state or the key |
| `~/.local/state/jev/cases/<project>/<YYYY-MM>.jsonl` | full sent states, only for repositories allowed with `--keep-cases` |
