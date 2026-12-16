/**
 * Classic finite-field Diffie-Hellman key exchange.
 *
 *   1. Alice and Bob agree on public parameters: a prime p and a base g.
 *   2. Alice picks a private number a and sends A = g^a mod p.
 *   3. Bob   picks a private number b and sends B = g^b mod p.
 *   4. Alice computes s = B^a mod p, Bob computes s = A^b mod p.
 *      Both get exactly the same shared secret s.
 *
 * This is an educational demonstration, NOT a production protocol:
 * - JavaScript BigInt math is not constant-time (timing side channels).
 * - Unauthenticated DH is vulnerable to man-in-the-middle attacks.
 * - The shared secret is not used as an AES key here (that needs a key
 *   derivation step such as HKDF, which is not part of this project yet).
 */
import { isPrime, modPow } from "./rsa";

export type DhParameters = { p: bigint; g: bigint };

export type DhExchange = {
  p: bigint;
  g: bigint;
  alicePrivate: bigint;
  bobPrivate: bigint;
  alicePublic: bigint;
  bobPublic: bigint;
  aliceSharedSecret: bigint;
  bobSharedSecret: bigint;
  secretsMatch: boolean;
};

// A prime this small is cheap to check with trial division.
const SMALL_PRIME_LIMIT = BigInt(10_000_000);

// RFC 3526, section 3: the 2048-bit MODP group (group 14), generator g = 2.
// These are public, standardized parameters - not secret.
const RFC3526_GROUP14_PRIME_HEX = [
  "FFFFFFFFFFFFFFFFC90FDAA22168C234C4C6628B80DC1CD1",
  "29024E088A67CC74020BBEA63B139B22514A08798E3404DD",
  "EF9519B3CD3A431B302B0A6DF25F14374FE1356D6D51C245",
  "E485B576625E7EC6F44C42E9A637ED6B0BFF5CB6F406B7ED",
  "EE386BFB5A899FA5AE9F24117C4B1FE649286651ECE45B3D",
  "C2007CB8A163BF0598DA48361C55D39A69163FA8FD24CF5F",
  "83655D23DCA3AD961C62F356208552BB9ED529077096966D",
  "670C354E4ABC9804F1746C08CA18217C32905E462E36CE3B",
  "E39E772C180E86039B2783A2EC07A28FB5C55DF06F4C52C9",
  "DE2BCBF6955817183995497CEA956AE515D2261898FA0510",
  "15728E5A8AACAA68FFFFFFFFFFFFFFFF",
].join("");

export const RFC3526_GROUP14: DhParameters = {
  p: BigInt(`0x${RFC3526_GROUP14_PRIME_HEX}`),
  g: BigInt(2),
};

// The instructor examples from the course PDF (pages 33-40).
// They are educational test vectors, not secure parameters.
export const DH_INSTRUCTOR_EXAMPLES = [
  {
    label: "Instructor Example 1",
    p: BigInt(17),
    g: BigInt(4),
    alicePrivate: BigInt(3),
    bobPrivate: BigInt(6),
  },
  {
    label: "Instructor Example 2",
    p: BigInt(23),
    g: BigInt(5),
    alicePrivate: BigInt(4),
    bobPrivate: BigInt(3),
  },
] as const;

/** Number of bits needed to write the value in binary. */
export function bitLength(value: bigint): number {
  return value <= BigInt(0) ? 0 : value.toString(2).length;
}

/**
 * Checks the public parameters.
 * Primality is only verified for small primes (the 2048-bit group is a
 * well-known standard constant and would be far too slow to test here).
 */
export function validateParameters({ p, g }: DhParameters): void {
  if (typeof p !== "bigint" || typeof g !== "bigint") {
    throw new Error("p and g must be BigInt values.");
  }
  if (p <= BigInt(2)) {
    throw new Error("p must be a prime greater than 2.");
  }
  if (p % BigInt(2) === BigInt(0)) {
    throw new Error("p must be an odd prime.");
  }
  if (p <= SMALL_PRIME_LIMIT && !isPrime(p)) {
    throw new Error(`p (${p.toString()}) is not prime.`);
  }
  if (g < BigInt(2) || g > p - BigInt(2)) {
    throw new Error("g must satisfy 2 <= g <= p - 2.");
  }
}

/** Private values must be in [2, p-2] so the math cannot collapse to 0 or 1. */
export function validatePrivateValue(value: bigint, p: bigint): void {
  if (typeof value !== "bigint") {
    throw new Error("Private value must be a BigInt.");
  }
  if (value < BigInt(2) || value > p - BigInt(2)) {
    throw new Error("Private value must satisfy 2 <= value <= p - 2.");
  }
}

/**
 * Public values must be real group elements: 0 and 1 are rejected because
 * they would make the shared secret degenerate. p-1 is allowed because the
 * course example itself produces B = 16 with p = 17.
 */
export function validatePublicValue(value: bigint, p: bigint): void {
  if (typeof value !== "bigint") {
    throw new Error("Public value must be a BigInt.");
  }
  if (value < BigInt(2) || value > p - BigInt(1)) {
    throw new Error("Public value must satisfy 2 <= value <= p - 1.");
  }
}

/**
 * Generates a random private exponent in [2, p-2] using the
 * cryptographically secure Web Crypto random generator.
 * Rejection sampling avoids modulo bias. Never uses Math.random().
 */
export function generatePrivateExponent(p: bigint): bigint {
  if (p <= BigInt(4)) {
    throw new Error("p is too small to generate a private value.");
  }

  const byteLength = Math.ceil(bitLength(p) / 8);
  const upperBound = p - BigInt(2);
  const bytes = new Uint8Array(byteLength);

  for (;;) {
    crypto.getRandomValues(bytes);
    let value = BigInt(0);
    for (const byte of bytes) {
      value = (value << BigInt(8)) | BigInt(byte);
    }
    if (value >= BigInt(2) && value <= upperBound) {
      return value;
    }
  }
}

/** A = g^a mod p (or B = g^b mod p for Bob). */
export function computePublicValue(
  privateValue: bigint,
  { p, g }: DhParameters
): bigint {
  validateParameters({ p, g });
  validatePrivateValue(privateValue, p);
  return modPow(g, privateValue, p);
}

/** s = otherPublicValue^myPrivateValue mod p. */
export function computeSharedSecret(
  theirPublicValue: bigint,
  myPrivateValue: bigint,
  p: bigint
): bigint {
  validatePublicValue(theirPublicValue, p);
  validatePrivateValue(myPrivateValue, p);
  return modPow(theirPublicValue, myPrivateValue, p);
}

/**
 * Runs one full exchange with the given private values.
 * Used by the instructor examples and by the tests.
 */
export function buildExchange(
  parameters: DhParameters,
  alicePrivate: bigint,
  bobPrivate: bigint
): DhExchange {
  const { p, g } = parameters;
  validateParameters(parameters);
  validatePrivateValue(alicePrivate, p);
  validatePrivateValue(bobPrivate, p);

  const alicePublic = computePublicValue(alicePrivate, parameters);
  const bobPublic = computePublicValue(bobPrivate, parameters);
  const aliceSharedSecret = computeSharedSecret(bobPublic, alicePrivate, p);
  const bobSharedSecret = computeSharedSecret(alicePublic, bobPrivate, p);

  return {
    p,
    g,
    alicePrivate,
    bobPrivate,
    alicePublic,
    bobPublic,
    aliceSharedSecret,
    bobSharedSecret,
    secretsMatch: aliceSharedSecret === bobSharedSecret,
  };
}

/** Runs one full exchange with freshly generated private values. */
export function createExchange(
  parameters: DhParameters = RFC3526_GROUP14
): DhExchange {
  validateParameters(parameters);
  const alicePrivate = generatePrivateExponent(parameters.p);
  const bobPrivate = generatePrivateExponent(parameters.p);
  return buildExchange(parameters, alicePrivate, bobPrivate);
}
