---
name: principle-boundary-discipline
description: "Apply when writing validation, parsing, error handling or a framework adapter, or adding a null check or catch: validate once where data enters, trust internal types, keep business logic pure, handle errors where something can act. Not for designing the types themselves (principle-model-the-domain)."
---

# Boundary discipline

**Apply when** code reads user input, arguments, config, the network or storage, calls another
package, or wires a framework; or when you are about to add a check or a `catch`.

**The rule.**

- **Check data where it enters.** At each boundary, parse the raw data into an internal type once,
  and fail there with an error that says what was wrong.
- **Trust what is inside.** Do not re-validate or null-check what a boundary already proved. Ask: is
  this data crossing a boundary right now? If not, the check is noise.
- **Keep business logic pure.** Typed data in, result out. No framework, I/O or clock inside it. A
  thin shell does the I/O.
- **Handle an error where something can act on it:** retry it, report it, or turn it into a message
  the user can use. Below that, let it propagate with its context. Never catch, log and carry on.
- **Expose domain types across a boundary,** not the transport, storage or framework types behind
  it.

**Why.** Scattered checks drift apart. One parser per boundary is one place to fix, and pure logic
tests without a framework.

**The sign you skipped it.** The same check in three layers; a raw request body or database row
passed deep into business code; a business function that needs a mock server to test; a `catch`
that logs and returns a default.
