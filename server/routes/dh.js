import express from "express";
import crypto from "node:crypto";
import { requireAuth } from "../middleware/requireAuth.js";

const router = express.Router();

// This exchange uses no stored state, but the endpoint still requires a
// signed-in user so it cannot be abused anonymously.
router.use(requireAuth);

/**
 * Modular exponentiation used ONLY to validate the public value received
 * from the browser (range + subgroup check). The actual Diffie-Hellman
 * secret is computed by OpenSSL below, not by this function.
 */
function modPow(base, exponent, modulus) {
  let result = BigInt(1);
  let b = base % modulus;
  let e = exponent;

  while (e > BigInt(0)) {
    if (e % BigInt(2) === BigInt(1)) {
      result = (result * b) % modulus;
    }
    b = (b * b) % modulus;
    e = e / BigInt(2);
  }

  return result;
}

// POST /api/dh/exchange
// Body: { clientPublic: "<hex>" }
//
// The server plays the other party in a classic finite-field Diffie-Hellman
// exchange using Node's native OpenSSL implementation of the standardized
// 2048-bit MODP group ("modp14", RFC 3526), generator g = 2.
//
// Response: group name, the group parameters, the server's public value, and
// a SHA-256 fingerprint of the shared secret. The server's private exponent
// and the raw shared secret are NEVER sent to the browser.
router.post("/exchange", (req, res) => {
  try {
    const clientPublicHex =
      typeof req.body?.clientPublic === "string"
        ? req.body.clientPublic.trim().toLowerCase()
        : "";

    // 2048-bit modulus -> at most 512 hex characters.
    if (!/^[0-9a-f]+$/.test(clientPublicHex) || clientPublicHex.length > 512) {
      return res
        .status(400)
        .json({ error: "clientPublic must be a hex string." });
    }

    // Native DH group from OpenSSL (same RFC 3526 group as the client).
    const serverDh = crypto.getDiffieHellman("modp14");
    const primeHex = serverDh.getPrime("hex");
    const prime = BigInt(`0x${primeHex}`);
    const clientPublic = BigInt(`0x${clientPublicHex}`);

    // Range check: reject 0, 1 and p-1 (and anything outside the field).
    if (clientPublic < BigInt(2) || clientPublic > prime - BigInt(2)) {
      return res.status(400).json({
        error: "clientPublic is not a valid Diffie-Hellman public value.",
      });
    }

    // Subgroup check for the safe prime p = 2q + 1: a valid element of the
    // prime-order subgroup satisfies A^q mod p = 1.
    const q = (prime - BigInt(1)) / BigInt(2);
    if (modPow(clientPublic, q, prime) !== BigInt(1)) {
      return res.status(400).json({
        error: "clientPublic is not in the prime-order subgroup.",
      });
    }

    // Fresh ephemeral private exponent for every request.
    serverDh.generateKeys();

    // OpenSSL performs the modular exponentiation for the shared secret.
    const sharedSecretHex = serverDh.computeSecret(
      clientPublicHex,
      "hex",
      "hex"
    );

    // Canonical encoding, identical to the browser side:
    // big-endian, zero-padded to the modulus length (256 bytes for modp14).
    const modulusBytes = primeHex.length / 2;
    const canonicalSecretHex = sharedSecretHex.padStart(modulusBytes * 2, "0");
    if (canonicalSecretHex.length !== modulusBytes * 2) {
      throw new Error("Unexpected shared secret length.");
    }

    // Fingerprint = integrity check, not key derivation.
    const serverSecretFingerprint = crypto
      .createHash("sha256")
      .update(Buffer.from(canonicalSecretHex, "hex"))
      .digest("hex");

    return res.json({
      group: "modp14 (RFC 3526, 2048-bit MODP group)",
      primeHex,
      generatorHex: serverDh.getGenerator("hex"),
      serverPublicHex: serverDh.getPublicKey("hex"),
      serverSecretFingerprint,
    });
  } catch {
    return res
      .status(400)
      .json({ error: "Invalid Diffie-Hellman public value." });
  }
});

export default router;
