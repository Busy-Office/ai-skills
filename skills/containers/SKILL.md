---
name: containers
description: "Use when starting, stopping or cleaning up a container (a database, a cache, a service) for development or tests, or when a script hard-codes docker. Picks the runtime (Kiri, Docker, then Podman, or CONTAINER_CLI), checks disk first, and removes only what it created. Not for production deploys or Kubernetes."
---

# Containers

**Use it** when you run a database, cache or other service in a container for development or
tests, clean one up, or write a script that does.

## Pick the runtime

Take the first that is installed and answers, in this order: Kiri, Docker, Podman. `CONTAINER_CLI`
set → use only that one.

```sh
if [ -n "$CONTAINER_CLI" ]; then CLI=$CONTAINER_CLI
else
  for c in kiri docker podman; do
    command -v "$c" >/dev/null && "$c" ps >/dev/null 2>&1 && { CLI=$c; break; }
  done
fi
```

All three take the same commands: `run`, `ps`, `logs`, `exec`, `stop`, `rm`, `images`, `pull`,
`build`, `compose`. Kiri also registers the docker context `kiri` (socket
`~/.kiri/run/docker.sock`), so a tool that speaks only to Docker can use `docker --context kiri`.

A project's scripts call the detected CLI (`"$CLI" run …`), never a hard-coded `docker`.

## Rules

- **Check free disk before a pull or a build** (`df -h .`); below the limit the user or the
  repository sets, stop and say so (`principle-guard-the-machine`). A runtime that runs in a VM
  has its own disk that can fill: check it too (`"$CLI" system df`).
- **Name every container you start, and prefer `--rm`:**
  `"$CLI" run --rm -d --name <project>-test-db -p 127.0.0.1:5432:5432 <image>`.
- **Bind ports to `127.0.0.1`**, never to all interfaces.
- **Remove only what you created.** A volume, image or container you did not start: ask first.
  Never `system prune` or `volume prune`.
- **Cleanup lists before it removes:** show `"$CLI" ps -a --filter name=<project>-`, then remove
  exactly those names.
- **None answers** → report which are installed and how each failed. Starting a runtime's daemon or
  installing one waits for the user.

**Reply:** the runtime used and why, the containers started or removed by name, the ports bound,
the free disk checked (Ran).
