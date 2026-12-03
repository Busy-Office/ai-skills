---
name: principle-boundary-discipline
description: "Apply when writing validation, parsing, error handling or a framework adapter: validate and parse at system boundaries (input, network, storage, other packages), trust internal types, keep business logic pure, and handle errors where they can be acted on."
---

# Boundary discipline

**Apply when** code reads input, config, the network or storage, calls another package, or wires a
framework; or when you are about to add a check or a `catch`.

**The rule.**

- **Validate at the boundary:** user input, command-line arguments, config, network, storage, another
  package's API. Parse raw data into the internal type there, once, and return a clear error.
- **Trust internal types.** Inside, no re-validation and no defensive null checks for what the
  boundary already proved. Ask: is this data crossing a boundary right now? If not, the check is
  redundant.
- **Keep business logic pure:** typed data in, result out; no framework, I/O or clock inside. The
  shell around it is thin and mechanical, and does the I/O.
- **Handle an error where it can be acted on:** retried, reported, turned into a message the user
  can use. Below that, let it propagate with its context; never catch, log and carry on.
- **Expose domain types across a boundary,** not the transport, storage or framework types behind it.

**Why.** Scattered checks are noisy, drift apart and give a false sense of safety. One parser per
boundary is one place to fix; pure logic tests without the framework.

**The sign you skipped it.** The same check in three layers; a raw request body or row passed deep
into business code; a business function that needs a mock server to test; a `catch` that logs and
returns a default.
