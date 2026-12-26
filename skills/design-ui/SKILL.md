---
name: design-ui
description: "Use to set up a project's UI contract (tokens, one font, one icon pack, shared UI layer), to build or change a screen on it, or to check screens for drift. Works with any framework or CSS approach. Not for proving a screen in the running app (verify-app), what a screen must do (write-spec) or judging a diff (review)."
disable-model-invocation: true
---

# Design UI

**Decide the look once, in one file, and build every screen from the same parts.** The contract,
`.agents/local/ui-contract.json`, says what is locked; the code follows it, and a script finds drift.
Tables, colours, motion and accessibility: [erp-ui-rules](references/erp-ui-rules.md). Read it before
Setup or Build.

## Setup, once per project

1. **Read what exists:** the framework, CSS approach, fonts, icon imports, shared components and tokens.
   Keep the stack the project has; this skill never brings one. **Done when:** each has a `file:line` or "none".
2. **Ask once** for the choices the code leaves open, with your recommendation
   (`decide#decide-at-the-right-level`). **Done when:** no field below is a guess.
3. **Write the token files,** then the contract:

   ```json
   {
     "stack": "React, CSS variables with CSS Modules",
     "token_files": ["src/ui/tokens.css"],
     "font": "Inter", "numerals": "tabular-nums",
     "icon_pack": "lucide-react",
     "primitives": "@/ui",
     "density": "compact", "variance": "low", "max_motion_ms": 300,
     "allow_gradient_text": false,
     "ui_roots": ["src"], "ignore": ["src/legacy/**"]
   }
   ```

   `stack`, `token_files`, `font` and `primitives` are required; the rest default to the values shown,
   except `icon_pack` (null: not checked), `ui_roots` (everything) and `ignore` (nothing).
4. **Make the UI layer thin:** only the primitives a screen needs now (`rules#subtract-before-you-add`),
   with no business word in a name or a prop. It fetches nothing: data comes through the project's one
   way to call its API. **Done when:** one real screen uses it and Check runs.

## Build a screen

1. **Start from the spec:** what the screen must do is in its `write-spec` page, if it has one.
2. **Import primitives from the UI layer only.** Something is missing → add it there, without business
   words, then use it. Never restyle a copy inside a screen.
3. **Handle all four states:** `loading`, `empty`, `error` (what failed, and what to do next) and `ready`.
4. **Work without a mouse:** Tab, Enter and Esc, a visible focus ring, and stable roles, labels or
   `data-testid="…"` handles that `verify-app` can drive.
5. **Confirm what destroys:** name the record and the effect, and focus the safe choice.
6. **Leave rules on the server.** The browser may hide a button or hint at a limit; the server decides
   permissions, totals and posting (`rules#boundary-discipline`).

**Done when:** Check below is clean and each of the four states has been seen in the running app.

## Check

`node <skill-dir>/scripts/ui-check.mjs --root <repo> [--contract .agents/local/ui-contract.json]`

- **Exit 0** clean, **1** findings as `file:line`, **2** no usable contract or nothing to scan, which is
  never a pass. Fix the code, not the contract; loosening the contract is the user's call.
- **It reads source text only.** Prove the screen with `verify-app`: each state, the keyboard path, and
  screenshots at desktop and narrow width. No second browser runner here.

**Reply:** the contract's path and what changed in it; the screens built and the states each handles; the
check's result (Ran); the `verify-app` evidence, or that nothing has proved the screen running yet.
