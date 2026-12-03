### Study before asking

**What an opened source settles is proved, not asked. The user gets only what stays open.**

Run it before you ask the user about a rule an outside authority may already settle: a law, a
published standard, a format specification, or how established products in the field behave. A
repository adds its own source order and scenario columns with a playbook that `extends` this one.

1. **Study.** One table, a row per point the change decides: the point, the source opened and its
   quote, and a label of settled, default or open (`principle-standard-first`). Whatever the
   sources say, these are also open: a reserved kind (`principle-decide-at-the-right-level`),
   anything irreversible, wider access, or a departure from what the user approved. Build nothing
   that depends on an open point before the user answers it.
2. **Scenario matrix.** Rows are the rules. Columns: the normal case, the limits, undo and redo in
   any order, past and future dates, two users at once, each role, and the repository's own
   columns. Every cell holds a named test, "not applicable: why", or a listed gap. Expected values
   come from the source, never from the code under test.
3. **Execute** every named test against the real system, not a mock of it
   (`principle-prove-it-works`). Reading code is not execution. Commit each test in the batch.
4. **Justify.** Every change of behaviour or wording in the diff maps to a row of the table. An
   unmapped change is open.
5. **Review.** A fresh reviewer who built nothing (`busy-office:review`) opens every cited source,
   compares each quote, re-labels each row, judges each gap and "not applicable", and lists every
   unmapped change. Neither the author nor a fixer downgrades a finding.
6. **Fix** the must-fix findings with a fresh fixer, then run steps 3 to 5 again on the new tip
   (`principle-stop-on-a-rule`). Not clean after 3 rounds → bring the user what is open.

**Reply:** the table's settled, default and open counts, the matrix gaps, the tests run (Ran), the
review rounds, and the open points as one question, each with a recommendation.
