import { argon2id } from "hash-wasm";

// Client-side file encryption for the vault.
// - A random per-file DEK (AES-256-GCM key) encrypts the file bytes.
// - The DEK is wrapped (encrypted) with a KEK derived from the vault password
//   using Argon2id + a random salt.
// - Only encrypted bytes + metadata leave the browser.

export const VAULT_KDF_ALGORITHM = "argon2id" as const;
export const VAULT_ENCRYPTION_ALGORITHM = "AES-256-GCM" as const;

// Reasonable Argon2id params for browser-side key derivation.
// Stored with each file so decryption can reproduce the same KEK.
export const DEFAULT_KDF_PARAMS = {
  memoryCost: 19456, // KiB (19 MiB)
  timeCost: 2,
  parallelism: 1,
  hashLength: 32, // 256-bit KEK
};

export type KdfParams = typeof DEFAULT_KDF_PARAMS;

export type EncryptedFilePayload = {
  ciphertext: Uint8Array;
  iv: string; // base64 (12 bytes)
  salt: string; // base64 (16 bytes)
  wrappedDek: string; // base64
  wrapIv: string; // base64 (12 bytes)
  kdfAlgorithm: typeof VAULT_KDF_ALGORITHM;
  kdfMemoryCost: number;
  kdfTimeCost: number;
  kdfParallelism: number;
  kdfHashLength: number;
  encryptionAlgorithm: typeof VAULT_ENCRYPTION_ALGORITHM;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
};

export type StoredFileCryptoMetadata = {
  iv: string;
  salt: string;
  wrappedDek: string;
  wrapIv: string;
  kdfAlgorithm: string;
  kdfMemoryCost: number;
  kdfTimeCost: number;
  kdfParallelism: number;
  kdfHashLength: number;
  encryptionAlgorithm: string;
  originalName: string;
  mimeType: string;
};

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength
  ) as ArrayBuffer;
}

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

export function base64ToBytes(base64: string): Uint8Array {
  if (typeof base64 !== "string" || base64.length === 0) {
    throw new Error("Invalid base64 value.");
  }
  let binary: string;
  try {
    binary = atob(base64);
  } catch {
    throw new Error("Invalid base64 value.");
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function getCrypto(): Crypto {
  if (!globalThis.crypto?.subtle) {
    throw new Error("Web Crypto API is not available in this browser.");
  }
  return globalThis.crypto;
}

function randomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  getCrypto().getRandomValues(bytes);
  return bytes;
}

async function deriveKek(
  password: string,
  salt: Uint8Array,
  params: KdfParams
): Promise<CryptoKey> {
  if (!password) {
    throw new Error("Vault password is required.");
  }

  const keyBytes = await argon2id({
    password,
    salt,
    parallelism: params.parallelism,
    iterations: params.timeCost,
    memorySize: params.memoryCost,
    hashLength: params.hashLength,
    outputType: "binary",
  });

  return getCrypto().subtle.importKey(
    "raw",
    toArrayBuffer(keyBytes),
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"]
  );
}

async function generateDek(): Promise<CryptoKey> {
  return getCrypto().subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    true, // extractable so we can wrap it
    ["encrypt", "decrypt"]
  );
}

async function encryptBytes(
  key: CryptoKey,
  iv: Uint8Array,
  plaintext: Uint8Array
): Promise<Uint8Array> {
  const encrypted = await getCrypto().subtle.encrypt(
    { name: "AES-GCM", iv: toArrayBuffer(iv) },
    key,
    toArrayBuffer(plaintext)
  );
  return new Uint8Array(encrypted);
}

async function decryptBytes(
  key: CryptoKey,
  iv: Uint8Array,
  ciphertext: Uint8Array
): Promise<Uint8Array> {
  const decrypted = await getCrypto().subtle.decrypt(
    { name: "AES-GCM", iv: toArrayBuffer(iv) },
    key,
    toArrayBuffer(ciphertext)
  );
  return new Uint8Array(decrypted);
}

export async function encryptFileForUpload(
  file: File,
  vaultPassword: string,
  params: KdfParams = DEFAULT_KDF_PARAMS
): Promise<EncryptedFilePayload> {
  if (!file) {
    throw new Error("A file is required.");
  }
  if (!vaultPassword) {
    throw new Error("Vault password is required.");
  }

  const plaintext = new Uint8Array(await file.arrayBuffer());

  // 1) Per-file random DEK (actual file encryption key).
  const dek = await generateDek();
  const iv = randomBytes(12); // 96-bit IV, unique per encryption

  // 2) Encrypt actual file bytes with AES-256-GCM.
  const ciphertext = await encryptBytes(dek, iv, plaintext);

  // 3) Derive KEK from vault password (Argon2id) using a random salt.
  const salt = randomBytes(16);
  const kek = await deriveKek(vaultPassword, salt, params);

  // 4) Wrap (encrypt) the DEK with the KEK. Unique wrap IV.
  const rawDek = new Uint8Array(await getCrypto().subtle.exportKey("raw", dek));
  const wrapIv = randomBytes(12);
  const wrappedDek = await encryptBytes(kek, wrapIv, rawDek);

  return {
    ciphertext,
    iv: bytesToBase64(iv),
    salt: bytesToBase64(salt),
    wrappedDek: bytesToBase64(wrappedDek),
    wrapIv: bytesToBase64(wrapIv),
    kdfAlgorithm: VAULT_KDF_ALGORITHM,
    kdfMemoryCost: params.memoryCost,
    kdfTimeCost: params.timeCost,
    kdfParallelism: params.parallelism,
    kdfHashLength: params.hashLength,
    encryptionAlgorithm: VAULT_ENCRYPTION_ALGORITHM,
    originalName: file.name,
    mimeType: file.type || "application/octet-stream",
    sizeBytes: file.size,
  };
}

export async function decryptDownloadedFile(options: {
  ciphertext: Uint8Array;
  metadata: StoredFileCryptoMetadata;
  vaultPassword: string;
}): Promise<{ bytes: Uint8Array; fileName: string; mimeType: string }> {
  const { ciphertext, metadata, vaultPassword } = options;

  if (!vaultPassword) {
    throw new Error("Vault password is required.");
  }
  if (metadata.encryptionAlgorithm !== VAULT_ENCRYPTION_ALGORITHM) {
    throw new Error("Unsupported encryption algorithm.");
  }
  if (metadata.kdfAlgorithm !== VAULT_KDF_ALGORITHM) {
    throw new Error("Unsupported key derivation algorithm.");
  }

  const salt = base64ToBytes(metadata.salt);
  const iv = base64ToBytes(metadata.iv);
  const wrapIv = base64ToBytes(metadata.wrapIv);
  const wrappedDek = base64ToBytes(metadata.wrappedDek);

  const params: KdfParams = {
    memoryCost: metadata.kdfMemoryCost,
    timeCost: metadata.kdfTimeCost,
    parallelism: metadata.kdfParallelism,
    hashLength: metadata.kdfHashLength,
  };

  // 1) Derive KEK from the vault password + stored salt/params.
  const kek = await deriveKek(vaultPassword, salt, params);

  // 2) Unwrap DEK (AES-GCM auth tag verifies correctness).
  let rawDek: Uint8Array;
  try {
    rawDek = await decryptBytes(kek, wrapIv, wrappedDek);
  } catch {
    throw new Error(
      "Could not unlock file key. The vault password may be incorrect."
    );
  }

  // 3) Import DEK and decrypt file bytes (AES-GCM verifies integrity).
  let dek: CryptoKey;
  try {
    dek = await getCrypto().subtle.importKey(
      "raw",
      toArrayBuffer(rawDek),
      { name: "AES-GCM" },
      false,
      ["decrypt"]
    );
  } catch {
    throw new Error("Invalid file encryption key.");
  }

  let plaintext: Uint8Array;
  try {
    plaintext = await decryptBytes(dek, iv, ciphertext);
  } catch {
    throw new Error(
      "Decryption failed. The file may be corrupted or the encryption metadata is invalid."
    );
  }

  return {
    bytes: plaintext,
    fileName: metadata.originalName || "download",
    mimeType: metadata.mimeType || "application/octet-stream",
  };
}
