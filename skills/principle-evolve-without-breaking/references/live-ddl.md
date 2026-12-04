# Schema changes on a live database

Shapes a migration must never emit against a table in use, and what to emit instead. The examples
are PostgreSQL; other databases have the same traps under other names.

| Never | Why it hurts | Instead |
|---|---|---|
| A new column with a volatile default (`now()`, a random id) | rewrites the whole table under an exclusive lock | add it nullable or with a constant default, then backfill in batches |
| `CREATE INDEX` on a populated table | blocks every write for the whole build | `CREATE INDEX CONCURRENTLY`, outside a transaction |
| A check or foreign-key constraint added and validated in one statement | scans every row under an exclusive lock | add it `NOT VALID`, then `VALIDATE CONSTRAINT` in a separate step |
| A column retyped in place | rewrites the table and breaks readers of the old type | expand-contract: a new column, backfill, switch readers, drop the old one later |
| `NOT NULL` set on a populated column | full scan under an exclusive lock | a `NOT VALID` check for `IS NOT NULL`, validate it, then set `NOT NULL` |

A first install on empty tables may use the plain forms: nothing is locked out. A migration that
runs inside a transaction cannot use `CONCURRENTLY`; split that step out.

Before landing, state an estimate per million rows and measure it on representative data.
