---
name: containers
description: "Use when you start, stop or clean up a development or test container (a database, a cache, a service), or a script hard-codes docker. Uses the runtime CONTAINER_CLI names, else the first installed one that answers, checks disk first, removes only what it started. Not for production deploys or Kubernetes."
---

# Containers

Run local services the same way on any machine; leave behind nothing you did not start.

## 1. Find the runtime

`CONTAINER_CLI` set → use only that (any Docker-compatible CLI). Otherwise probe what is
installed; the first that answers wins. Works in any POSIX shell:

```sh
CLI=
if [ -n "${CONTAINER_CLI:-}" ]; then CLI=$CONTAINER_CLI
else
  for c in docker podman nerdctl; do
    if command -v "$c" >/dev/null 2>&1 && "$c" ps >/dev/null 2>&1; then CLI=$c; break; fi
  done
fi
```

These take the same subcommands (`run`, `ps`, `logs`, `exec`, `stop`, `rm`, `pull`, `build`).
`compose` is built into Docker; Podman needs a compose provider (podman-compose or docker-compose) installed.
Scripts call `"$CLI"`, never a literal `docker`.

`CLI` empty: report which runtimes are installed and how each failed. Starting a daemon or
installing one waits for the user.

**Done when:** `CLI` names a runtime that answered `ps`, or the failure is reported.

## 2. Check disk

Before a pull or build, check free space on the host (`df -h .`) and in the runtime's VM disk,
which fills separately (`"$CLI" system df`). Stop and say so below the limit the user or repository
sets, or below 10 GB free on either when none is set (`principle-guard-the-machine`).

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
