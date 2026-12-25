# Database

Module of the `check-security` skill. Each rule ends in the test that proves it.

## Queries

- **Parameterized SQL only.** No query text built from input, including table and column names;
  choose those from an allowlist. *Test:* a name containing `'` or `--` is stored as data and the
  query plan is unchanged.

## Tenant isolation

Choose one and prove it:

- **A database per tenant,** with the connection chosen from the authenticated tenant, never from a
  request parameter; or
- **Row-level security in PostgreSQL:** every tenant table has a `tenant_id`, `ENABLE ROW LEVEL
  SECURITY` and `FORCE ROW LEVEL SECURITY` (so the table owner is held to the policy too), and a
  policy comparing `tenant_id` with a per-transaction setting the application sets after sign-in.
  Superusers and roles with `BYPASSRLS` skip every policy, so the runtime role is neither.

*Negative tests, in the suite:* tenant A's session reading, updating and deleting tenant B's rows by
id gets zero rows or an error; a query with the tenant setting missing returns nothing; a new
table without a policy fails a schema check.

## Roles

- **Migration role and runtime role are different.** Migrations run as the owner; the application
  runs as a role that owns nothing, so it cannot `DROP`, `ALTER`, `TRUNCATE` or disable row
  security. *Test:* as the runtime role, `ALTER TABLE`, `DROP TABLE` and `SET row_security = off`
  on a tenant table are refused.
- **Grant per table and per action,** never `ALL` and never on future tables by default.

## Audit and posted records

- **Append-only audit tables:** `REVOKE UPDATE, DELETE, TRUNCATE` from the runtime role (and from
  `PUBLIC`); inserts only. *Test:* the runtime role's `DELETE` on an audit row is refused.
- **Posted is final.** A posted invoice, journal entry or payment is never edited; a correction is
  a new reversing record linked to the original. *Test:* an `UPDATE` on a posted row is refused.
- **Tamper evidence, when the stakes call for it:** each audit row carries a hash of the previous
  row's hash and its own content, checked by a verifier, and a copy streams to a write-once
  external store.

## Encrypted columns

- **Personal, bank and tax fields use envelope encryption:** AES-256-GCM with a data key per tenant
  or per record, the data key wrapped by a key in a KMS or vault, a unique nonce per encryption,
  and the algorithm and key version stored with the ciphertext ([crypto-and-pqc](crypto-and-pqc.md)).
- **Search without decrypting** through a keyed hash (HMAC) column when exact match is needed.
- *Tests:* a database dump shows no plaintext for those columns; a row encrypted under an old key
  version still decrypts after rotation; changing one byte of a ciphertext fails authentication.
