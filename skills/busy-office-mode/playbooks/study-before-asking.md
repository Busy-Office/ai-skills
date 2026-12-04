### Study before asking

**What an opened source settles is proved, not asked. The user hears only what stays open.**

Run it before you ask the user about a rule an outside authority may already settle: a law, a
published standard, a format specification, or how established products in the field behave. A
repository adds its own source order and scenario columns in a playbook that `extends` this one.

1. **Study.** Build one table with a row for each point the change decides: the point, the source
   you opened and its quote, and a label of settled, default or open (`principle-standard-first`).
   Some points stay open whatever the sources say: a reserved kind
   (`principle-decide-at-the-right-level`), anything irreversible, wider access, or a departure from
   what the user approved. Build nothing that rests on an open point until the user answers it.
2. **Scenario matrix.** One row per rule. Columns: the normal case, the limits, undo and redo in
   any order, past and future dates, two users at once, each role, plus the repository's own
   columns. Every cell holds a named test, "not applicable: why", or a listed gap. Expected values
   come from the source, never from the code under test.
3. **Execute** every named test against the real system, not a mock of it
   (`principle-prove-it-works`). Reading code is not running it. Commit each test with the batch.
4. **Justify.** Every change of behavior or wording in the diff maps to a row of the table. A
   change with no row is open.
5. **Review.** A fresh reviewer who built none of it (`busy-office:review`) opens every cited
   source, compares each quote, re-labels each row, judges each gap and each "not applicable", and
   lists every change with no row. Neither the author nor a fixer may downgrade a finding.
6. **Fix** the must-fix findings with a fresh fixer, then repeat steps 3 to 5 on the new tip
   (`principle-stop-on-a-rule`). Still not clean after 3 rounds → take what is open to the user.

**Reply:** how many rows are settled, default and open, the matrix gaps, the tests run (Ran), the
review rounds, and the open points as one question, each with a recommendation.
