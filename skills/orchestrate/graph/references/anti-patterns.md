# Anti-patterns: the lint's catalog, and what it cannot see

`scripts/graph-lint.mjs` emits one row per mechanical finding, keyed by the ids
below. **error**: the script will not run or resume. **warn**: it runs but
wastes or misleads. **info**: worth a sentence. The review closes every row:
fixed, or named as a false positive with the reason.

| id | name | sev | detects | why it matters | fix |
|---|---|---|---|---|---|
| G1 | meta-not-literal | error | `export const meta = {…}` missing, not first, or holding an identifier, call, spread or template | the harness reads `meta` before running; computed values cannot be read | a pure literal with `name`, `description`, optional `phases` |
| G2 | typescript-syntax | error | `: string`, `interface`, `<T>`, `as const`, `import type` | scripts are plain JS; TypeScript fails to parse | drop annotations; shapes live in schemas |
| G3 | forbidden-call | error | `Date.now()`, `Math.random()`, argless `new Date()` | a resumed run replays calls and must get the same values | pass timestamps in `args`; vary prompts by index; stamp results after the workflow returns |
| G4 | node-api | error | `import`, `require(`, `fs.`, `process.` | the script has no filesystem or Node runtime | agents read files; the script reads `args` |
| G5 | unfiltered-results | warn | a `parallel()` or `pipeline()` result mapped, spread or indexed with no `.filter(Boolean)` first | a thrown thunk is `null` in the array; `.items` on `null` crashes the merge | `.filter(Boolean)` where it is used |
| G6 | barrier-smell | warn | `await parallel(…)` → per-item transform → `await parallel(…)` with no cross-item read between | the transform did not need the whole set; fast items idle for the slowest | one `pipeline()` with the transform as a stage |
| G7 | agent-as-plumbing | warn | an `agent()` prompt opening with *combine, merge, flatten, dedupe, concatenate, collect, aggregate* or *gather* | tokens spent arranging, not judging; nondeterministic where code is not | `flatMap`, a `Map` on a key, `filter` (`contracts.md`) |
| G8 | unbounded-cycle | warn | a `while` or `for(;;)` with no dry counter, round cap, `budget.total` guard or `break` | a loop stopped by the 1000-agent backstop has spent everything | a counter that reaches zero and a budget guard (`cycles.md`) |
| G9 | dedupe-against-confirmed | warn | a loop filtering fresh items against the array it pushes confirmed results into, with no `seen` Set | rejected findings come back fresh every round; the loop never runs dry | `seen.add` before verifying; filter on `seen` |
| G10 | worktree-on-readonly | warn | `isolation: 'worktree'` on an agent whose prompt is review, audit, read, research, find or verify, with no write verb | setup and disk per agent for nothing; worktrees help only writers | drop it; keep it on parallel writers only |
| G11 | phase-inside-stage | warn | a bare `phase()` inside a `pipeline()` or `parallel()` callback | `phase()` is global display state; stages interleave and labels race | `opts.phase` on the `agent()` call |
| G12 | schema-required-mismatch | error | `required` names a key missing from `properties`, or the root is not `type: 'object'` | unsatisfiable; `agent()` throws | `required ⊆ properties`; object root |
| G13 | no-return | warn | no top-level `return` | the result is `undefined`; the caller has to dig through the journal | `return { … }` what the caller needs |
| G14 | silent-cap | warn | `.slice(0, N)`, `.slice(-N)` or a top-N with no `log()` of what was dropped | truncation reads as "covered everything" | `log(\`kept N of M\`)` at the cut |
| G15 | blanket-model-override | info | `model:` on every or nearly every `agent()` | moves the graph to a tier instead of tiering it | override bounded nodes only (`cost-model.md`) |
| G16 | unchunked-fan-out | warn | a `parallel()` or `pipeline()` that puts more agents in flight than the default cap (3, `principles-control#guard-the-machine`): over more than 3 items, over a list of unknown width, or nested in another fan-out's callback so the widths multiply past 3. A singular `wave`, `chunk` or `batch` counts the size argument of the call its own `for … of` reads (`waves(xs, 5)` is 5; `chunk(xs, CAP)` reads `const CAP = 5`), else 3 (`chunks` is every wave at once); `.slice(i, i + N)` counts N | more agents in flight than the machine is guarded for | waves (`topologies.md`, Waves) |

Rows are evidence. A G6 on a barrier the review can defend (a real cross-set
dedupe hidden in a helper the lint cannot follow) is closed by saying so once,
with the line.

## What the lint cannot see

A reader has to look for these; the review writes a row for each one found.

- **Self-verification.** A finder whose prompt ends "then double-check your
  answer" has no verifier: the same context will justify, not refute. Row:
  *no verifier on edge X*; fix in `verification.md`.
- **A barrier earned by nothing.** `await parallel` followed by a synthesis
  agent that never compares items, only concatenates them. Ask of every
  barrier which line reads two items together; no line, no barrier.
- **A cycle with no stable key.** `seen` is filled with descriptions; two
  finders word one bug two ways and the loop never dries. Key on
  `file:line:kind` or whatever is stable in the domain.
- **A fan-out over an unscoped list.** `files` came from an agent asked to
  "list the relevant files": the width is unknown before the run, the
  estimate is fiction, and scouting sits on the most expensive seat. Scout in
  the main context and pass the list in.
- **The wrong verifier shape.** Three identical refuters on a finding that can
  fail three ways share one blind spot; use lenses (`verification.md`).
- **Width without a wave count.** A fan-out of 40 at the default cap of 3 is
  fourteen waves; "40 in parallel" estimates one agent-time.
- **A merge that judges nothing.** A final "write the report from these" agent
  is fine when the report needs judgment. If it only needs a table, the table
  is code.
