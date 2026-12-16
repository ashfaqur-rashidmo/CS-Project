/**
 * Educational textbook RSA demo (client-side only).
 *
 * Follows the classroom PDF workflow:
 * Key Generation -> Message Encoding -> Encryption -> Ciphertext
 * -> Decryption -> Message Decoding -> Verification.
 *
 * Small-prime textbook RSA is for learning only. It is NOT secure for
 * real file/data protection (no padding like OAEP).
 */

export type RsaKeyPair = {
  p: bigint;
  q: bigint;
  n: bigint;
  z: bigint; // phi(n) = (p-1)(q-1), named "z" as in the PDF
  d: bigint; // private exponent
  e: bigint; // public exponent
};

export type RsaTextEncryptionResult = {
  originalMessage: string;
  encodedBlocks: bigint[];
  ciphertextBlocks: bigint[];
};

export type RsaTextDecryptionResult = {
  ciphertextBlocks: bigint[];
  decryptedBlocks: bigint[];
  recoveredMessage: string;
};

export type RsaDemoResult = {
  keys: RsaKeyPair;
  originalMessage: string;
  encodedBlocks: bigint[];
  ciphertextBlocks: bigint[];
  decryptedBlocks: bigint[];
  recoveredMessage: string;
};

const INTEGER_PATTERN = /^-?\d+$/;
const A_CODE = "A".charCodeAt(0);
const Z_CODE = "Z".charCodeAt(0);

export const SUPPORTED_CHARACTERS_DESCRIPTION =
  "Uppercase letters A-Z (A=1, B=2, ..., Z=26)";

export function parseBigIntInput(label: string, raw: string): bigint {
  const value = raw.trim();
  if (value === "") {
    throw new Error(`${label} is required.`);
  }
  if (!INTEGER_PATTERN.test(value)) {
    throw new Error(`${label} must be a whole number (integers only).`);
  }
  return BigInt(value);
}

export function isPrime(value: bigint): boolean {
  if (value < BigInt(2)) return false;
  if (value === BigInt(2)) return true;
  if (value % BigInt(2) === BigInt(0)) return false;
  for (let i = BigInt(3); i * i <= value; i += BigInt(2)) {
    if (value % i === BigInt(0)) return false;
  }
  return true;
}

export function gcd(a: bigint, b: bigint): bigint {
  let x = a < BigInt(0) ? -a : a;
  let y = b < BigInt(0) ? -b : b;
  while (y !== BigInt(0)) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

/** Square-and-multiply modular exponentiation. */
export function modPow(base: bigint, exponent: bigint, modulus: bigint): bigint {
  if (modulus <= BigInt(0)) throw new Error("Modulus must be greater than 0.");
  if (exponent < BigInt(0)) throw new Error("Exponent must not be negative.");

  let result = BigInt(1) % modulus;
  let b = ((base % modulus) + modulus) % modulus;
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

/** Extended Euclidean Algorithm: returns x,y such that a*x + b*y = gcd(a,b). */
export function extendedGcd(
  a: bigint,
  b: bigint,
): { gcd: bigint; x: bigint; y: bigint } {
  let oldR = a;
  let r = b;
  let oldX = BigInt(1);
  let x = BigInt(0);
  let oldY = BigInt(0);
  let y = BigInt(1);

  while (r !== BigInt(0)) {
    const q = oldR / r;
    [oldR, r] = [r, oldR - q * r];
    [oldX, x] = [x, oldX - q * x];
    [oldY, y] = [y, oldY - q * y];
  }
  return { gcd: oldR, x: oldX, y: oldY };
}

/** Modular multiplicative inverse: returns x where (a*x) mod m = 1. */
export function modInverse(a: bigint, m: bigint): bigint {
  if (m <= BigInt(1)) {
    throw new Error("Modulus for inverse must be greater than 1.");
  }
  const { gcd: g, x } = extendedGcd(a, m);
  if (g !== BigInt(1)) {
    throw new Error("No modular inverse exists because values are not coprime.");
  }
  return ((x % m) + m) % m;
}

export function encodeCharacter(char: string): bigint {
  if (char.length !== 1) {
    throw new Error("Expected a single character.");
  }
  const code = char.charCodeAt(0);
  if (code < A_CODE || code > Z_CODE) {
    throw new Error(
      `Unsupported character "${char}". Supported characters: ${SUPPORTED_CHARACTERS_DESCRIPTION}.`,
    );
  }
  return BigInt(code - A_CODE + 1);
}

export function decodeCharacter(value: bigint): string {
  const min = BigInt(1);
  const max = BigInt(26);
  if (value < min || value > max) {
    throw new Error(
      `Cannot decode numeric block ${value.toString()} to A-Z (expected 1-26).`,
    );
  }
  return String.fromCharCode(A_CODE + Number(value - BigInt(1)));
}

export function encodeMessage(message: string): bigint[] {
  if (message.length === 0) {
    throw new Error("Message is required.");
  }

  const blocks: bigint[] = [];
  for (const char of message) {
    blocks.push(encodeCharacter(char));
  }
  return blocks;
}

export function decodeMessage(blocks: bigint[]): string {
  return blocks.map(decodeCharacter).join("");
}

export function validateMessageForKey(message: string, n: bigint): bigint[] {
  const blocks = encodeMessage(message);
  for (const block of blocks) {
    if (block >= n) {
      throw new Error(
        `Encoded block ${block.toString()} is not smaller than n (${n.toString()}). Choose a key with larger n.`,
      );
    }
  }
  return blocks;
}

export function encryptBlocks(blocks: bigint[], e: bigint, n: bigint): bigint[] {
  return blocks.map((m) => {
    if (m < BigInt(0) || m >= n) {
      throw new Error(`Plaintext block ${m.toString()} must satisfy 0 <= M < n.`);
    }
    return modPow(m, e, n);
  });
}

export function decryptBlocks(blocks: bigint[], d: bigint, n: bigint): bigint[] {
  return blocks.map((c) => {
    if (c < BigInt(0) || c >= n) {
      throw new Error(`Ciphertext block ${c.toString()} must satisfy 0 <= C < n.`);
    }
    return modPow(c, d, n);
  });
}

export function validateKeyPair(keys: RsaKeyPair): void {
  const { p, q, n, z, d, e } = keys;
  if (!isPrime(p)) throw new Error("p must be a prime number.");
  if (!isPrime(q)) throw new Error("q must be a prime number.");
  if (p === q) throw new Error("p and q must be different primes.");
  if (n !== p * q) throw new Error("n must equal p × q.");
  const expectedZ = (p - BigInt(1)) * (q - BigInt(1));
  if (z !== expectedZ) throw new Error("z must equal (p - 1)(q - 1).");
  if (d <= BigInt(1) || d >= z) throw new Error("d must satisfy 1 < d < z.");
  if (gcd(d, z) !== BigInt(1)) throw new Error("d must be coprime with z.");
  if (e <= BigInt(1) || e >= z) throw new Error("e must satisfy 1 < e < z.");
  if (gcd(e, z) !== BigInt(1)) throw new Error("e must be coprime with z.");
  if ((e * d) % z !== BigInt(1)) throw new Error("e and d must satisfy e × d ≡ 1 (mod z).");
}

export function buildKeyPairFromPrimesAndD(p: bigint, q: bigint, d: bigint): RsaKeyPair {
  if (!isPrime(p) || !isPrime(q)) {
    throw new Error("p and q must be prime numbers.");
  }
  if (p === q) {
    throw new Error("p and q must be different primes.");
  }

  const n = p * q;
  const z = (p - BigInt(1)) * (q - BigInt(1));

  if (d <= BigInt(1) || d >= z) {
    throw new Error("d must satisfy 1 < d < z.");
  }
  if (gcd(d, z) !== BigInt(1)) {
    throw new Error("d must be coprime with z (gcd(d, z) = 1).");
  }

  // PDF workflow: choose d, then calculate e as modular multiplicative inverse of d mod z.
  const e = modInverse(d, z);

  const keys: RsaKeyPair = { p, q, n, z, d, e };
  validateKeyPair(keys);
  return keys;
}

/**
 * Generates a small textbook demo key pair.
 * Follows PDF notation: chooses d and computes e = d^-1 mod z.
 * Ensures n > 26 so A-Z blocks are valid.
 */
export function generateDemoKeys(): RsaKeyPair {
  const primes = [
    BigInt(3),
    BigInt(5),
    BigInt(7),
    BigInt(11),
    BigInt(13),
    BigInt(17),
    BigInt(19),
    BigInt(23),
    BigInt(29),
    BigInt(31),
  ];

  const maxAttempts = 200;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const p = primes[Math.floor(Math.random() * primes.length)];
    const q = primes[Math.floor(Math.random() * primes.length)];
    if (p === q) continue;

    const n = p * q;
    if (n <= BigInt(26)) continue; // must fit A-Z mapping (1-26)

    const z = (p - BigInt(1)) * (q - BigInt(1));
    if (z <= BigInt(2)) continue;

    // Pick a valid private exponent d, then compute e (PDF workflow).
    const dCandidates: bigint[] = [];
    for (let d = BigInt(3); d < z; d += BigInt(1)) {
      if (gcd(d, z) === BigInt(1)) dCandidates.push(d);
    }
    if (dCandidates.length === 0) continue;

    const d = dCandidates[Math.floor(Math.random() * dCandidates.length)];
    const e = modInverse(d, z);

    // Avoid trivial/symmetric exponents when possible.
    if (e === d) continue;
    if (e <= BigInt(1) || e >= z) continue;

    return { p, q, n, z, d, e };
  }

  // Safe fallback (not the instructor example; still valid textbook demo).
  return buildKeyPairFromPrimesAndD(BigInt(5), BigInt(11), BigInt(7));
}

export const RSA_INSTRUCTOR_EXAMPLE = {
  message: "SUZANNE",
  keys: {
    p: BigInt(3),
    q: BigInt(11),
    n: BigInt(33),
    z: BigInt(20),
    d: BigInt(7),
    e: BigInt(3),
  } as RsaKeyPair,
  ciphertextBlocks: [
    BigInt(28),
    BigInt(21),
    BigInt(20),
    BigInt(1),
    BigInt(5),
    BigInt(5),
    BigInt(26),
  ],
};

export function runRsaTextDemo(message: string, keys: RsaKeyPair): RsaDemoResult {
  validateKeyPair(keys);
  const encodedBlocks = validateMessageForKey(message, keys.n);
  const ciphertextBlocks = encryptBlocks(encodedBlocks, keys.e, keys.n);
  const decryptedBlocks = decryptBlocks(ciphertextBlocks, keys.d, keys.n);
  const recoveredMessage = decodeMessage(decryptedBlocks);
  return {
    keys,
    originalMessage: message,
    encodedBlocks,
    ciphertextBlocks,
    decryptedBlocks,
    recoveredMessage,
  };
}
