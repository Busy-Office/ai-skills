---
name: containers
description: "Use when you start, stop or clean up a development or test container (a database, a cache, a service), or a script hard-codes docker. Picks Kiri, Docker, then Podman unless CONTAINER_CLI says otherwise, checks disk first, removes only what it started. Not for production deploys or Kubernetes."
---

# Containers

Run local services the same way on any machine; leave behind nothing you did not start.

## 1. Find the runtime

First installed runtime that answers wins: Kiri, Docker, Podman. `CONTAINER_CLI` set → use only
that. Works in zsh and bash:

```sh
CLI=
if [ -n "${CONTAINER_CLI:-}" ]; then CLI=$CONTAINER_CLI
else
  for c in kiri docker podman; do
    if command -v "$c" >/dev/null 2>&1 && "$c" ps >/dev/null 2>&1; then CLI=$c; break; fi
  done
fi
```

All three take the same subcommands (`run`, `ps`, `logs`, `exec`, `stop`, `rm`, `pull`, `build`,
`compose`). A Docker-only tool reaches Kiri via `docker --context kiri`. Scripts call `"$CLI"`,
never a literal `docker`.

`CLI` empty: report which runtimes are installed and how each failed. Starting a daemon or
installing one waits for the user.

**Done when:** `CLI` names a runtime that answered `ps`, or the failure is reported.

## 2. Check disk

Before a pull or build, check free space on the host (`df -h .`) and in the runtime's VM disk,
which fills separately (`"$CLI" system df`). Below the limit the user or repository sets, stop and
say so (`principle-guard-the-machine`).

**Done when:** both numbers are read and above the limit.

## 3. Start

Name every container after the project, prefer `--rm`, and bind ports to localhost only:

```sh
"$CLI" run --rm -d --name myproj-test-db -p 127.0.0.1:5432:5432 postgres:16
```

**Done when:** `"$CLI" ps` shows it running.

## 4. Clean up

- List first: `"$CLI" ps -a --filter name=myproj-`. Remove exactly the names you started.
- Anything you did not start (container, volume, image): ask first.
- Never `system prune` or `volume prune`.

**Done when:** the listing shows none of your containers.

**Reply:** the runtime and why, each container started or removed by name, ports bound, free
disk on host and VM (Ran).
