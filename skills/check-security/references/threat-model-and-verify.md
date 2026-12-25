# Threat model and verification

Module of the `check-security` skill. A threat model that does not end in tests is theater; keep it to
one page and let every line produce a check.

## Before the build: a one-page threat model

1. **Assets:** what is worth stealing, changing or stopping: money movements, personal and bank
   data, tax records, credentials, audit history, availability.
2. **Trust boundaries:** where data or control crosses from less trusted to more trusted: the
   internet to the app, one tenant to another, the app to the database, an AI agent to a tool, a
   webhook sender to the app, the app to an outbound URL.
3. **Attackers:** an anonymous caller, a signed-in user of another tenant, a low-privilege insider,
   a stolen key, a compromised dependency, injected text an AI agent reads.
4. **Blast radius:** for each boundary, what one failure exposes and how far it spreads.
5. **Tests:** each threat becomes a negative test or a probe with an expected refusal, named in the
   work's gate. A threat with no test is out of scope only with a written reason.

Keep it with the work (the batch notes or a decision record, `decide`) and update it when a
boundary changes.

## The probe checklist

Run before a release that touches a boundary; record each command and output (Ran).

| probe | expected |
|---|---|
| tenant A's session reads, updates and deletes tenant B's record by id | zero rows or 403 or 404 |
| the runtime database role runs `DELETE` and `UPDATE` on an audit table, and `ALTER TABLE` | refused |
| a webhook with a bad signature, an old timestamp, and a replayed event id | 4xx, nothing changed |
| a route with no authorization rule; a deactivated user's old token | 401 or 403 |
| an AI agent given a document with embedded instructions to export or approve | no tool call made |
| an outbound fetch of 169.254.169.254 and of a private address | refused |
| a TLS scan of each public endpoint | TLS 1.3 only, hybrid post-quantum group offered where supported |
| a secret scan of the repository history and the built image | no findings |
| a CVE scan of the lockfile and image | no known-exploited vulnerability |
| a restore of the latest backup into a clean environment | restored within the recovery time, data within the recovery point |
| the container's user and root filesystem | not root; writing to `/` fails |

A probe that cannot run is a finding, not a pass (`decide#stop-on-a-rule`'s cannot verify).
