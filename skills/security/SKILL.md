---
name: security
description: "Use when a change touches sign-in, permissions, tenants, money, stored personal data, encryption, secrets, webhooks, outbound fetches, containers, backups or an AI agent's tools, or before building one. Threat model first, then each control proved by a negative test or probe. Not for general code review (review)."
disable-model-invocation: true
---

# Security

**A control exists only when a test that should be refused is refused.** Every security claim is
proved by an executable negative test or probe: the wrong tenant is denied, the runtime role cannot
delete the audit row, the replayed webhook gets a 4xx. A sentence saying "it is secure" is
Inferred and counts for nothing (`principles-verify#prove-it-works`).

Pick the modules the work touches, read only those, and turn each rule you rely on into a test.

| module | read when the work touches |
|---|---|
| [app-and-auth](references/app-and-auth.md) | sign-in, sessions, roles, approvals, input handling, webhooks, AI agents and tool servers acting for a user |
| [database](references/database.md) | SQL, tenants, database roles, migrations, audit tables, encrypted columns |
| [crypto-and-pqc](references/crypto-and-pqc.md) | encryption, hashing, passwords, tokens, signatures, TLS, records kept for years |
| [infrastructure](references/infrastructure.md) | ports, containers, secrets, outbound fetches, dependencies, backups, rate limits |
| [threat-model-and-verify](references/threat-model-and-verify.md) | before building anything above, and the probe checklist before a release |

## Steps

1. **Threat model first,** before the build: assets, trust boundaries, attackers, blast radius,
   each threat ending in a test to write ([threat-model-and-verify](references/threat-model-and-verify.md)).
   **Done when:** every threat has a named negative test or probe, or a written reason it is out of scope.
2. **Apply the modules** the change touches. Deny by default; a missing rule refuses.
   **Done when:** each control the change relies on maps to a rule in a module.
3. **Write the refusal tests** next to the code: the call that must fail, failing for the right
   reason (`principles-verify#test-behavior-not-implementation`). Watch each one fail on a copy
   with the control removed.
   **Done when:** every test passed with the control and failed without it (Ran).
4. **Probe the running system** where a test cannot reach: TLS, ports, the database role, a
   restore drill. **Done when:** each probe's command and output are recorded.
5. **Review** with the Security lens of `review`, briefed with these modules.

## Hard stops

Stop and ask before going on (`decision#decide-at-the-right-level`):

- a control is proposed with no test that shows it refusing;
- one tenant's data is reachable from another's session, role or key;
- the runtime database role can alter schema, bypass row security, or update or delete audit rows;
- a secret sits in the repository, an image, a log or a plain `.env` in production;
- an AI agent can approve its own action, spend for its own person, or follow instructions found
  inside data it reads;
- a homegrown or deprecated cryptographic algorithm is used, or an encrypted field has no
  algorithm and key version.

Wider access, keys and anything irreversible stay reserved kinds for the user in every case.

**Reply:** the threat model in a few lines; each control with its refusal test or probe and its
result (Ran); what is out of scope and why; and any hard stop hit.
