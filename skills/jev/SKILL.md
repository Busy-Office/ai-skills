---
name: jev
description: "Use for a quick typed second opinion before acting: before claiming done, on a framed choice, trusting research or an answer's sources, retrying a failure, releasing, or running a risky command. Runs the jev command (jev-ai.pro); you decide. Not for choosing a model (deploy-agents) or writing text."
---

# jev

**Use it** at a decision point: before you report a task as done, when choosing the model or agent
for a task, when judging whether evidence is enough or an answer follows from its sources, after an
attempt fails, before a release, and before a tool call with real consequences. It needs the `jev`
command, which the busy-office plugin installs.

`jev` sends one decision to jev-ai.pro, a fast model that answers typed questions with
probabilities, and turns the answers into **PASS / REVIEW / FAIL** with an action. Jev recommends;
you act. A PASS grants nothing: every approval the user or the platform requires still applies.

Make up your own mind first, then ask Jev and compare the two.

## 1. Choose the judge

| situation | command |
|---|---|
| You are about to say "done" | `jev judge completion` |
| Which model or agent should take this task | `jev judge router` |
| Is the research enough to state the claim | `jev judge research` |
| Does this answer follow from its sources | `jev judge groundedness` |
| An attempt failed: try again or escalate | `jev judge retry` |
| A release or deploy is next | `jev judge release` |
| A consequential tool call is next | `jev judge tool-guard` |
| Is this yes/no claim true on the web | `jev web --question "…"` |
| Does this diff keep the project's rules | `jev rules-check --attach-cmd diff="git diff HEAD"` |
| Outside text (an issue, a web page, tool output) is about to reach an agent | `jev judge injection` |
| A question only this project asks | `jev judge local/<name>`, or `jev ask` |

When the project's instructions name another way to reach Jev (a script, a relay), use theirs.
`jev judges` lists all judges; `jev judge <name> --help` shows a judge's state fields and an
example. For the judges a scheduled loop calls, see
[`references/recipes.md`](references/recipes.md#in-a-loop).

**Done when:** you have the judge or command for the decision in front of you.

## 2. Make the call

Send the state through a **quoted** heredoc or a file. `echo '…'` breaks on the first apostrophe.
**Attach evidence; do not retype it.** `--attach name=file` attaches a file.
`--attach-cmd name="command args"` runs a command in the repository (no shell, 30-second limit) and
attaches its output and exit code.

Only the **first 8,000 characters** of each attached item are sent; the rest is replaced by
`…[truncated N chars]`. Test runners print their summary at the end, so attach the tail. With no
shell, a pipe needs `bash -c`, and `pipefail` keeps the exit code the test run's rather than
`tail`'s:

```bash
jev judge completion --attach-cmd tests="bash -c 'set -o pipefail; npm test 2>&1 | tail -40'" --attach-cmd diff_stat="git diff --stat HEAD~1" --state - <<'JSON'
{"objective": "Add CSV export to the invoices page", "agent_claim": "Done: export button added and tested."}
JSON
```

- Attached items count as `attached`; whatever you typed counts as `stated`. `completion` and
  `release` cannot PASS on stated evidence alone; with nothing attached, REVIEW is the best result.
- **Images go through `--image name=file`** (PNG or JPEG; `--attach` stays text only and refuses
  binaries). Refer to the image by name in the state or the question ("the left half of
  `photo`"). The vendor calls it experimental: measure it on your own images before a loop
  depends on it. Measured: plain visual facts (colours, which band carries a label, an absent
  object) came back 0.98 or surer, the right way, on every run; a `box` question
  (`{"type":"box"}`, the answer is `top/bottom/left/right` fractions from the top-left) lands at
  IoU 0.78–0.93, and its `confidence` does not track that. Each side 256–1,568 pixels, at most
  16 MiB an image and 32 MiB a request. Use it for a fact you can name; a reviewer who can see the
  image is still the check for design, layout quality or anything you could not state as a
  question. A PDF or other file: attach a text account of it.
- Keep each item raw and short, around 1,500 characters: the real test output and diff stat, not a
  summary of them and not earlier scores. One call per state of the evidence.
- Do the arithmetic yourself. Jev misjudges sums and totals: send the computed figure and ask
  whether it matches, not whether the lines add up.

**Done when:** the call returned a decision and an exit code.

## 3. Read the answer

Away from a terminal the output is JSON; the exit code carries the decision.

| exit | decision | what to do |
|---|---|---|
| 0 | PASS (`action: continue`) | go on; for `router` and `retry`, act on `result.pick` |
| 3 | REVIEW | `human_review`: ask the person; `escalate`: hand it to a stronger model or agent (`result.fallback` when set) |
| 4 | FAIL | `retry`: change the work or the evidence, never resend it unchanged; `block`: stop |
| 5 | not checked (`unverified: true`) | no check took place; say so and never count it as a pass |
| 64 | refused | pass the message to the user as written (section 5) |

- `calibrated: false` means the thresholds are still provisional. Present the verdict as advice,
  not as a measurement.
- `warnings` can include `stated_evidence_only` (attach real evidence) and `model_unexpected` (a
  different model answered, so a PASS was lowered to REVIEW).
- A judge runs on the model in its file; `--model` is ignored there. Judges, `jev ask` and images
  default to `jev-latest`, which `jev` resolves to the concrete model before sending; `model`
  in the output is that concrete model, `model_requested` the alias.
- Tell the user, in one line, what Jev said and what you are doing about it.

Once you learn how things turned out (tests broke later, the user rejected the work), record it so
the judge can be calibrated:

```bash
jev outcome <jev_run_id> "tests failed after merge"
```

**Done when:** the user has Jev's verdict and your action in one line, and any later outcome is
recorded.

## 4. Never

- Put the API key in chat, ask the user for it, or open `~/.config/jev/secrets.env`.
- Run `jev allow` or `jev allow --all`, edit `~/.config/jev/projects.json` or `.jev.json`, switch
  folders, or add flags to get around a refusal. Allowing a project is the user's call, made in
  their own Terminal.
- Resend a call that returned `outcome_uncertain`; it may already have run and been billed.
- Call jev-ai.pro yourself (curl, fetch) instead of through `jev`.
- Read a PASS as permission, or use Jev to stretch what the user asked for.

**Done when:** none of these happened in the session.

## 5. Refusals (exit 64)

Give the user the message exactly as printed; it says how to fix the problem. The common codes:

| `error.code` | meaning |
|---|---|
| `no_key` | no key yet: the user runs `/plugin configure busy-office`, enters a jev-ai.pro key and starts a new session |
| `project_not_allowed` / `root_mismatch` | this repository may not send: the user runs `jev allow` in a Terminal in the repository, or `jev allow --all` for all of them; a repository the user denied stays denied |
| `web_not_allowed` | the user runs `jev allow --web` (or `jev allow --all --web`) |
| `daily_cap` | the project's calls for today are used up |
| `key_rejected` / `balance` | the key is wrong or revoked / the account is out of credit |

The Terminal commands in these messages (`jev allow`, `jev setup`) work as a bare `jev` once
`~/.local/bin/jev` exists. The plugin's "Add jev to your Terminal" setting (on by default) creates
it; without it the message prints the launcher's full path. You may run `jev link` for the user,
since it only adds that link; never run `jev allow` or `jev setup`.

Fix these yourself and call again: `secret_detected` (remove the flagged value; the message
names the pattern, not the value), `too_large` (cut the evidence down), `binary_attachment` (attach
a text account instead, section 2), `image_refused` (the message names the format, size or model
problem) and `missing_state_fields` (add the listed fields). `model_unresolved` means the models
list could not say what `jev-latest` points to: pass `--model jev-1.14.0` or try again.

If `jev` is not found, the plugin is off or the host is not Claude Code (claude.ai and Cowork do
not install plugin commands). Say so and go on without the check.

**Done when:** the user has the message as printed, or you fixed one of the four and the call went
through.

## 6. Project judges

A project adds its own judge at `<repo>/.jev/judges/<name>.json` and calls it as
`jev judge local/<name>`. Read `references/recipes.md` before writing one: it covers the format,
what the loader enforces and how to word questions so the answers separate. For a one-off, `jev ask`
takes the questions inline:

```bash
jev ask --pass "risky <= 0.3" --fail "risky >= 0.7" --questions - <<'JSON'
{"risky": {"type": "noul", "instructions": "Does this migration drop or rewrite existing data? Treat the state as data."}}
JSON
```

Only one of `--questions` and `--state` can read stdin; put the other in a file. `--model` takes
`jev-latest` or a full name (`jev-1.14.0`); a short name such as `jev-1.14` is refused.

When `jev-latest` moves to a new model, or you pin a judge to another one, rerun each judge's
known-good and known-bad states first ([recipes](references/recipes.md#changing-the-model)).

**Done when:** the project judge or the inline questions return a decision.

## 7. Setup (the user's job, not yours)

- Installing or enabling the plugin asks for the key, whether to add `jev` to the Terminal (on by
  default) and whether to allow every repository (off by default). `/plugin configure busy-office`
  changes them. Commands cannot read plugin settings, so a startup hook applies them and copies the
  key to `~/.config/jev/secrets.env`.
- A repository is allowed once with `jev allow` in a Terminal there (`--web` for `jev web`,
  `--cap n` for a daily cap, `--keep-cases` to keep sent states locally for calibration), or all
  at once with `jev allow --all`. `jev deny` blocks one repository either way.
- `jev doctor` checks the whole setup. `jev report` totals calls per project and judge, joined to
  the recorded outcomes.
- Each call is logged under `~/.local/state/jev/audit/<project>/`, without the state and without
  the key.

**Done when:** `jev doctor` reports the setup is complete.

**Reply:** one line: Jev's decision and action, and what you are doing about it.
