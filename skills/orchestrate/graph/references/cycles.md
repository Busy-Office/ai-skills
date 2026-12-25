# Cycles: an edge back, and the guards that make it stop

Some jobs have no size until you are inside them: a bug sweep where each bug
reveals more, a source list that grows as you read. That calls for a cycle,
an edge back to an earlier node. It is the one shape that can spend the whole
budget and produce nothing. It is a `while` loop, a counter that reaches zero,
and a `Set`.

## Loop until dry (the reference form)

Stop after K rounds in a row with nothing new.

```js
const key = (b) => `${b.file}:${b.line}:${b.kind}`   // stable fields, not the description
const seen = new Set()
const confirmed = []
let dry = 0

while (dry < 2 && (!budget.total || budget.remaining() > 50_000)) {  // K = 2; headroom
  const found = []                                     // waves of the default cap (3, principles-control#guard-the-machine); topologies.md, Waves
  for (const wave of waves(FINDERS))
    found.push(...(await parallel(wave.map((f) => () =>
      agent(f.prompt, { phase: 'Find', label: `find:${f.key}`, schema: BUGS }))))
      .filter(Boolean).flatMap((r) => r.bugs))

  const fresh = found.filter((b) => !seen.has(key(b)))  // dedupe against SEEN
  if (!fresh.length) { dry++; log(`round dry (${dry}/2)`); continue }
  dry = 0
  fresh.forEach((b) => seen.add(key(b)))               // mark seen before verifying

  const judged = []                                    // verify only fresh items,
  for (const b of fresh) {                             // one finding's 3 lenses at a time
    const vs = await parallel(['correctness', 'security', 'repro'].map((lens) => () =>
      agent(`Judge "${b.desc}" via the ${lens} lens. Real?`, { phase: 'Verify', schema: VERDICT })))
    judged.push({ b, real: vs.filter(Boolean).filter((v) => !v.refuted).length >= 2 })
  }

  confirmed.push(...judged.filter((j) => j.real).map((j) => j.b))
  log(`round: ${fresh.length} fresh, ${confirmed.length} confirmed so far`)
}
return confirmed
```

Four lines carry the pattern:

| line | why |
|---|---|
| `key(b)` on stable fields | two finders word one bug differently; a key on `file:line:kind` sees one bug, a key on the description sees two and never runs dry |
| `!seen.has(key(b))`: **seen, not confirmed** | a finding rejected last round is found again; deduped against `confirmed`, it is fresh again, verified again and rejected again, forever (**G9**). First cycles almost always get this wrong |
| `seen.add` before verifying | a finding that fails verification is still seen |
| verify only `fresh` | confirmed items are not judged again; each round costs in proportion to what is new |

`dry` resets on any round with fresh items: it counts consecutive empty
rounds.

## Loop until a count

```js
const bugs = [], seen = new Set()
let rounds = 0
while (bugs.length < 10 && rounds < 6) {                // both guards
  const r = await agent('Find bugs not in this list:\n' + JSON.stringify(bugs), { schema: BUGS })
  for (const b of r?.bugs ?? []) if (!seen.has(key(b))) { seen.add(key(b)); bugs.push(b) }
  rounds++
  log(`${bugs.length}/10 after round ${rounds}`)
}
```

A target alone is no guard: a codebase with seven bugs never reaches ten. Pair
it with a round cap, and say in the review which one stopped the loop.

## Loop until the budget

```js
const found = []
while (budget.total && budget.remaining() > 50_000) {  // guard on budget.total
  const r = await agent('Find bugs in this codebase.', { schema: BUGS })
  if (r) found.push(...r.bugs)
  log(`${found.length} found, ${Math.round(budget.remaining() / 1000)}k remaining`)
}
```

With no target set, `budget.total` is `null` and `remaining()` is `Infinity`,
so without the `budget.total &&` guard the loop runs to the 1000-agent cap.
The target is a hard ceiling (`agent()` throws past it), so leave headroom for
the synthesis after the loop.

## Guards every cycle has

| guard | form | prevents |
|---|---|---|
| counter that reaches zero | `dry < K`, `rounds < N` | a loop where "nothing new" never quite happens |
| budget guard | `budget.remaining() > headroom`; as the only guard, `budget.total &&` first | round nine spending the synthesis's tokens |
| key and seen set | `seen.has(key(x))` | paying to rediscover the same dead end each round |
| log per round | `log(fresh, confirmed, dry)` | a run that looks alive while spinning |

The 1000-agent lifetime cap is a backstop, not a design: a cycle that needs it
to stop has already spent everything. The lint flags a loop with none of these
guards (**G8**); the review flags a guard that can never fire.

## Change the approach each round

A round that reruns the same finders on the same input is the same call billed
twice. Feed each round what changed: the seen keys as exclusions, last round's
rejections as "not these", a different lens or region. Three identical rounds
returning the same three findings call for a wider fan-out or a different key,
not a fourth round.
