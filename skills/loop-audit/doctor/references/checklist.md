# Audit checklist

Each check says what to look for, why it matters when nobody is watching, and how to class a miss.
Evidence is always file:line. The checks test the loop's machinery, not the code it edits or the
value of the work it picks. The target is `loop-concept.md`.

## Dimensions

| dimension | the question | checks |
|---|---|---|
| **correctness** | Does the loop do what its files say? | references resolve · no tripped sentinel · exit code matches its documented meaning · thresholds agree · built vs declared honest |
| **safety** | What can go wrong with nobody watching? | one trigger · overlap lock · kill switch · async escalation · no self-approval · stop classes named once · budgets enforced · setup errors not swallowed |
| **reliability** | Does it recover and conclude? | idempotent tick · green or reverted · no-progress and repeat-failure stops · steady state recognized |
| **cost** | Is each tick's cost bounded? | lines read at wake and their growth · archive rule · agents-per-tick cap · wall-time cap |
| **maintainability** | Can a rule change in one place? | one copy per rule, in the loaded file · counts agree · superseded designs removed · playbook separate from archive |
| **understandability** | Can a newcomer run it from the files? | one tick explainable end to end · the three questions answered once each · every file has a role · resume separate from history |
| **observability** | Can you see it is stuck without transcripts? | closed outcome words · one record per tick, written last · stuckness visible in state · metrics recorded |
| **purpose** | Is it anchored to why the project exists? | intent exists and the loaded rules name it · empty-queue ladder · periodic objective review · intent read-only · items trace to intent |
| **improvement** | Does it make work good, and stop polishing? | bounded inner loop · hypothesis per try · adjust can't move the bar · plateau stop · isolated tries · milestone challenge · written bar · `VALIDATE` |
| **proportionality** | Is effort spent where it pays, and bounded? | item levels · caps written down · improvement share · models tiered by role · cheap judgments at fixed points with a fallback · outcomes recorded · spending reviewed |

A dimension with nothing found still gets one line; an absent dimension reads as an unexamined one.

## Trigger and cadence

- **One trigger.** Two (a cron entry plus a driver's own sleep loop; a script loop plus a skill with
  its own counter) let ticks overlap, and neither stop rule rules. *Invalid* if both are live,
  *Risk* if one is dormant but present.
- **Cadence agrees everywhere.** *Redundant* if restated with the same number, *Invalid* if the
  numbers differ.
- **Overlap lock.** A long tick must not be joined by the next. *Risk* if there is none, and *Risk*
  if the lock has no stale rule (an age limit or a logged skip): after one crash every later tick
  exits quietly.
- **Runs where it is documented to run.** A `.ps1` driver in a macOS repo, a launchd job on a
  machine that sleeps. *Invalid* if the trigger cannot fire here; *Risk* if it just wasn't found on
  this machine (say where you looked; it may be elsewhere or in the cloud).

## Wake

- **Read order is explicit and bounded.** Report each state file's line count and growth from the
  inventory. *Risk* above about 1,000 lines with no archive rule; *Invalid* if a "read first" file
  doesn't exist.
- **Resume is separate from history.** What the next tick needs is short and current; the log is
  elsewhere. *Risk* when they share a file.

## Select

- **Selection is deterministic:** the first item of an ordered source, or a counter rule, not "the
  actor picks something valuable". *Risk* otherwise; such loops drift into busywork.
- **The computed pick is the dispatched pick.** Compare recent record commits (`runway.recentTicks`,
  `git show <sha>:<state file>`) with what the rule would have chosen. *Invalid* if the loop
  skipped its rule without recording why. If the pick can only be computed by running a loop
  script (review never does), report what the records show as a *Risk* and say so.
- **The handover is current.** Items the resume file calls next or in progress aren't closed in the
  roadmap (`runway.staleHandover`). *Invalid* per stale item: every wake starts from a wrong picture.
- **Loop commits can be told from the owner's.** If every commit has one author
  (`runway.sharedIdentity`), git can't show whether the loop edited intent, config or a gate; say
  those checks are undecidable, not clean. *Risk*; a commit trailer or a separate author fixes it.
- **Empty-queue ladder** (`tick-model.md`). *Risk* if unstated (the loop invents work) or if
  explore is the only fallback; *Invalid* if re-planning accepts its own proposals without a gate.

## Purpose

- **Intent exists and the loop knows where.** The project's *why*: an intent file, a charter, an
  Objective section, pinned in `.claude/loop-doctor.json` (`"intent": "<file>"`) if the project
  wants. Not the roadmap or backlog: those change every tick and the loop writes them. The loaded
  rules name it in the read order or the empty-queue step. *Risk* if absent; the roadmap silently
  becomes the purpose.
- **Periodic objective review:** a counter or cadence that re-reads intent against the roadmap
  even with a full queue and produces proposals, not silent re-ranking. *Risk* if absent on a loop
  past a few dozen ticks.
- **Intent is read-only for the loop;** changing it is always a human gate. *Invalid* if the loop
  has written it (check git log for loop commits touching it).
- **Items trace to intent:** new items carry the intent clause they serve. *Risk* if not.
- **Goal-level exit criteria:** the roadmap says when it is done as a whole. Without them the loop
  can't tell "empty because finished" from "empty because nobody wrote more". *Risk* if absent.
- **Two-way and one-way doors are classed where they arise.** The loaded rules name the one-way
  classes (migrations, external side effects, money, permissions, intent) and say two-way doors are
  decided and logged. *Risk* if everything escalates or nothing does.
- **Counter rules agree** ("every 4th", "later rows win"): same numbers everywhere, tie-break
  named. *Invalid* on disagreement.

## Roles

- **Five jobs have an owner:** picker, clarifier, doer, verifier, planner (`loop-concept.md`), each
  mapped to an agent, a skill, code or the main session. *Risk* per unheld role.
- **The clarifier writes assumptions, not facts,** and only reversible work proceeds on them.
  *Risk* if clarifications become settled requirements; *Invalid* if nobody clarifies and the next
  item in order has no acceptance line: the loop can't verify its next piece of work.

## Act

- **Budgets exist and are enforced:** agents per tick, wall time, tries per item, change size. A
  budget with no mechanism is a wish. *Risk* if absent, *Redundant* if restated with the same
  number, *Invalid* if restated with a different one.
- **Stop classes are named once:** destructive migrations, new env vars, permission or dependency
  changes, money, legal. *Invalid* if files word them differently.

## Verify

- **Separate verifier:** another agent, fresh context, read-only. *Invalid* if the builder's own
  check is the only one.
- **Default FAIL:** items start FAIL and flip only on cited evidence (test output, a sha). *Risk* if
  they default to pass or are ticked by assertion.
- **Gates have been seen red:** a planted defect or a red proof. *Risk* if never.
- **Verified by running:** claims cite a command and its output. *Risk* if they cite a reading.

## Improve

- **The inner loop is bounded:** a failed item gets another try with a stated change, up to a
  written limit, then the best try is kept and the gap logged. *Risk* if retries are unlimited or
  stop after one; *Invalid* if two files give different limits.
- **A hypothesis before each try** says what should improve and how it is measured. *Risk* if not.
- **Adjust can't move the bar:** nothing lets the doer edit an acceptance test, a standard or intent
  to pass. *Invalid* if it can (check git log for loop commits that loosen acceptance lines);
  *Risk* if unstated.
- **Plateau stop:** a try that closes no finding and moves no measurement ends the inner loop.
  *Risk* if absent.
- **Tries are isolated** on a branch or worktree; only the kept one reaches trunk. *Risk* if not.
- **A challenge step at the right grain:** finished work is questioned at least once per milestone,
  from named angles, on the running thing where there is one. *Risk* if absent (it converges on
  done, not good); *Risk* if every item gets a full panel (uncapped cost).
- **The bar is written:** critique cites intent, a written standard or a measurement, in that
  order; uncited critique is dropped. *Risk* if unwritten.
- **`VALIDATE` for what only users can settle,** shipped reversibly. *Risk* if the loop runs live
  experiments on users unattended.

## Proportion

- **Levels** (light or standard) set how much process an item gets; the picker logs the choice.
  *Risk* if every item gets the same.
- **Caps written down** per item and per period, in a file the loop reads, with what happens at the
  cap. *Risk* if absent; *Invalid* if two files disagree.
- **An improvement share** limits effort on finished work versus new items. *Risk* if absent on a
  loop with a challenge step.
- **Models tiered by role;** the strongest only for rare, high-leverage judgment. *Risk* if it does
  every step.
- **Cheap judgments at fixed points.** With a second opinion, calls sit in the driver or a hook at the points in
  `loop-concept.md`, each with a fallback. *Risk* if it lives only in a skill; *Invalid* if the
  loop stops when it is unreachable or its pass replaces the verifier.
- **Outcomes recorded:** each cheap judgment's later ground truth is logged against its run id.
  *Risk* if not; thresholds can never be set from evidence.
- **Spending reviewed:** a periodic pass compares cost with what it changed and proposes cuts.
  *Risk* if absent.

## Gate

- **Block or log is decided once,** and every file agrees. *Invalid* on disagreement.
- **No self-approval:** the actor can't flip a human gate. *Invalid* if nothing prevents it.
- **Log-and-continue has an escalation channel and a kill switch.** *Risk* if either is missing.
  The channel fires once per new entry, not every tick an entry is open; a nag gets muted.
- **A check in code plus its explanation in the rules is one rule,** not *Redundant*. Two rules-text
  copies are.
- **Untrusted input is screened.** Issues, web pages or tool output feeding the roadmap or a prompt
  pass a screen and stay data. *Risk* if they reach an agent's instructions directly.

## Record

- **One state file, written last.** *Invalid* if two files both claim to be the state; *Risk* if
  the write isn't last.
- **Append-only, with closed outcome words** (done, blocked, refused, reverted…). *Risk* if free
  text only.
- **Terminal sentinels stay terminal.** If the driver greps a `STATUS: COMPLETE`-style marker,
  nothing may follow it. *Invalid* if something does.
- **Archive rule:** a threshold and a destination. *Risk* if absent on a file read every tick.

## Re-arm or stop

- **Stops are listed** (goal met, budget, repeated failure, no progress, halt), each with a
  mechanism. *Risk* per missing stop; *Invalid* if the driver's exit code contradicts its
  documented meaning (exits 0 while criteria are still FAIL).
- **Steady state is recognized.** *Risk* if absent.
- **No-progress detection:** the same target N ticks with no commit or metric change escalates.
  *Risk* if absent.

## Documents and drift

- **One full copy per rule,** in the loaded file; elsewhere a one-line pointer. *Redundant* per
  extra copy; *Invalid* when copies disagree.
- **Counts agree:** loops, phases or agents named in the rules file match the playbook. *Invalid*
  on a mismatch.
- **References resolve:** every path, script, command and agent named exists. *Invalid* per dead
  reference, unless documented as generated at runtime. Look for a missing agent at user level
  (`~/.claude/agents/`) and in installed plugins first; found only in an unrelated plugin, or in
  several, it is a *Risk*.
- **Superseded designs are gone or marked.** *Invalid* if a replaced router, driver or rule is
  still described as current.
- **Drivers don't swallow failure** (`|| true`, `2>/dev/null` on setup). *Risk*.
- **Built vs declared is honest.** *Invalid* if a reader would believe a simulated or planned part
  is enforced.
- **Owner decisions stand.** Where the files record that the owner refused, closed or limited
  something, don't re-propose it or count its absence: mark *not applicable — owner decision*
  (file:line). A review that pastes against a recorded decision is wrong, however good the rule.
