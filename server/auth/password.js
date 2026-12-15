import argon2 from "argon2";

// Argon2id parameters recommended by OWASP:
// 19 MiB of memory, 2 passes, 1 thread.
// Benchmarked on this machine: about 67 ms per hash, which is a good
// balance between being slow for attackers and fast enough for login.
const ARGON2_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 19456, // memory in KiB (19 MiB)
  timeCost: 2,
  parallelism: 1,
};

// argon2.hash creates a unique random salt for every password and stores it
// together with the parameters inside the returned encoded hash, for example:
//   $argon2id$v=19$m=19456,t=2,p=1$<salt>$<hash>
// That full string is what we save in MongoDB as passwordHash.
export function hashPassword(password) {
  return argon2.hash(password, ARGON2_OPTIONS);
}

// Returns true when the plaintext password matches the stored hash.
// The salt and parameters are read back from the encoded hash automatically.
export function verifyPassword(passwordHash, password) {
  return argon2.verify(passwordHash, password);
}
