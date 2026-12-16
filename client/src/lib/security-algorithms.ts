// Educational descriptions of the algorithms used by the project.
// The status field must reflect the real implementation, never an aspiration.
import type { SecurityAlgorithm } from "./types";

export const securityAlgorithms: SecurityAlgorithm[] = [
  {
    id: "password-hashing",
    purpose: "Password hashing",
    name: "Argon2id",
    description:
      "Stores account passwords as slow, memory-hard hashes with a unique salt. The plain password is never saved.",
    location: "Server",
    status: "Implemented",
  },
  {
    id: "file-encryption",
    purpose: "File encryption",
    name: "AES-256-GCM",
    description:
      "Encrypts each file with a fresh 256-bit key and an authentication tag that detects tampering.",
    location: "Browser",
    status: "Implemented",
  },
  {
    id: "key-protection",
    purpose: "Key protection",
    name: "RSA-OAEP",
    description:
      "Wraps each file's AES key with the user's RSA public key so only their private key can unwrap it.",
    location: "Browser",
    status: "Planned",
  },
  {
    id: "file-digest",
    purpose: "File digest",
    name: "SHA3-256",
    description:
      "Creates a 256-bit fingerprint of the encrypted file. Any change to the bytes changes the digest.",
    location: "Browser",
    status: "Planned",
  },
  {
    id: "digital-signature",
    purpose: "Digital signature",
    name: "RSA-PSS",
    description:
      "Signs the SHA3-256 digest with the user's private key, proving who uploaded the file.",
    location: "Browser",
    status: "Planned",
  },
  {
    id: "key-exchange",
    purpose: "Key exchange demo",
    name: "Classical Diffie-Hellman",
    description:
      "Shows how two parties can agree on a shared secret over a public channel using finite-field math. Demonstrated on the Security Center page (educational, not used for vault keys yet).",
    location: "Browser",
    status: "Implemented",
  },
];
