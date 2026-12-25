# Infrastructure

Module of the `check-security` skill. Each rule ends in the probe or test that proves it.

## Network exposure

- **Databases, caches and admin consoles bind to localhost or a private network, never a public
  address** (`run-containers` binds ports to `127.0.0.1`). *Probe:* a connection from outside the
  private network to the database port fails.

## Containers

- **Run as a non-root user,** with a read-only root filesystem (writable only where needed, as
  mounted temp folders), `--cap-drop=ALL` plus only the capabilities the service needs, and no
  privileged mode.
- **Pinned, minimal images:** a small base image referenced by digest (`image@sha256:...`), rebuilt
  when the base is patched. *Probe:* the running container's user is not root and writing to `/`
  fails.

## Secrets

- **A KMS or vault holds production secrets,** injected at run time and rotated on a schedule and on
  any suspected leak. Never in the repository, an image layer, a log line, or a plain `.env` file in
  production. *Probe:* a secret scan of the repository history and the built image finds nothing.
- **Logs redact** tokens, keys, passwords and personal fields before they are written.

## Outbound requests (SSRF)

- **Every fetcher of a user-supplied URL uses an egress allowlist,** resolves the host itself, and
  refuses private ranges (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 127.0.0.0/8, ::1, fc00::/7)
  and the cloud metadata address 169.254.169.254, including after redirects.
- *Test:* fetching the metadata address, a private address, and a public name that resolves to a
  private address are each refused.

## Supply chain

- **Lockfiles committed and enforced** (an install that would change the lockfile fails in CI).
- **Dependency checks:** a CVE scan on every change and an SBOM per release; a known-exploited
  vulnerability blocks the release.
- **No shell injection:** processes start with an argument list, never a shell string built from
  data (the repository's shell-safety test is the pattern).

## Ransomware and availability

- **Backups are encrypted, kept offline or write-once,** and in a separate account or location from
  production, so the credentials that run production cannot delete them.
- **A measured restore drill** on a schedule: restore to a clean environment, time it, and compare
  with the recovery point and recovery time targets (RPO, RTO). An untested backup is not a backup.
  *Probe:* the last drill's date, restore time and data age are recorded.
- **Per-tenant rate limits and row caps** on queries and exports, so one tenant or a stolen key
  cannot exhaust the service or pull everything at once. *Test:* the limit returns 429; an export
  over the cap is refused or paged.
