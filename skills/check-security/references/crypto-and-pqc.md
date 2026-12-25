# Cryptography and post-quantum readiness

Module of the `check-security` skill. Business and financial records are kept seven to ten years or
more, so data captured today can be decrypted later by a future quantum computer ("harvest now,
decrypt later"). The answer is crypto-agility now and post-quantum algorithms where they are ready,
not a rewrite.

## Crypto-agility, always

- **Every encrypted value, token and signature carries `alg_id` and `key_id`** in a versioned
  envelope, so the algorithm and key can change without guessing what old data used.
- **A tested rotation path:** new writes use the new key or algorithm at once; a background job
  re-encrypts or re-signs old records; reads accept both until the job reports zero old records.
  *Test:* a record under the old `key_id` decrypts, gets re-encrypted, and the old key can then be
  retired with nothing failing.
- **No homegrown cryptography,** and none of MD5, SHA-1, DES, 3DES, RC4, ECB mode, or RSA below 2048
  bits. Use the platform's or a well-reviewed library's primitives only.

## Symmetric encryption and hashing

These are already considered quantum-resistant at these sizes:

- **Encryption:** AES-256-GCM (unique 96-bit nonce per key; never reuse one), or ChaCha20-Poly1305.
- **Hashing:** SHA-256, SHA-384 or SHA-3; HMAC-SHA-256 for keyed integrity.
- **Passwords:** Argon2id (or scrypt), with parameters tuned to the hardware and stored with the
  hash, so they can be raised later. *Test:* a stored hash records its algorithm and parameters,
  and a login with old parameters upgrades the hash.

## Transport: at the edge, not in application code

- **TLS 1.3** only for public endpoints, with hybrid post-quantum key exchange
  `X25519MLKEM768` (classical X25519 plus ML-KEM-768, NIST FIPS 203) enabled at the reverse proxy,
  CDN or load balancer once it supports it, falling back to X25519 for old clients.
- *Probe:* a TLS scan of the endpoint shows TLS 1.3, no TLS 1.0 or 1.1, and the hybrid group
  offered; record the tool, command and output.

## Long-lived signatures

- **E-invoices, root certificates, audit verifiers and archived records** that must still verify
  years from now use versioned signature envelopes that can carry a post-quantum signature: ML-DSA
  (NIST FIPS 204) or SLH-DSA (NIST FIPS 205), alone or alongside today's Ed25519 or ECDSA.
- Until a library and the receiving party support them, sign classically but keep the envelope's
  `alg_id` so a second, post-quantum signature can be added without changing the format.
- *Test:* a verifier reads the envelope's `alg_id`, refuses an unknown one, and verifies a record
  signed under an older algorithm.
