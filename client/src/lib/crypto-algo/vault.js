import { argon2id } from "hash-wasm";
// Client-side file encryption for the vault.
// - A random per-file DEK (AES-256-GCM key) encrypts the file bytes.
// - The DEK is wrapped (encrypted) with a KEK derived from the vault password
//   using Argon2id + a random salt.
// - Only encrypted bytes + metadata leave the browser.
export const VAULT_KDF_ALGORITHM = "argon2id";
export const VAULT_ENCRYPTION_ALGORITHM = "AES-256-GCM";
// Reasonable Argon2id params for browser-side key derivation.
// Stored with each file so decryption can reproduce the same KEK.
export const DEFAULT_KDF_PARAMS = {
    memoryCost: 19456, // KiB (19 MiB)
    timeCost: 2,
    parallelism: 1,
    hashLength: 32, // 256-bit KEK
};
function toArrayBuffer(bytes) {
    return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
}
export function bytesToBase64(bytes) {
    let binary = "";
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
        const chunk = bytes.subarray(i, i + chunkSize);
        binary += String.fromCharCode(...chunk);
    }
    return btoa(binary);
}
export function base64ToBytes(base64) {
    if (typeof base64 !== "string" || base64.length === 0) {
        throw new Error("Invalid base64 value.");
    }
    let binary;
    try {
        binary = atob(base64);
    }
    catch {
        throw new Error("Invalid base64 value.");
    }
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
}
function getCrypto() {
    if (!globalThis.crypto?.subtle) {
        throw new Error("Web Crypto API is not available in this browser.");
    }
    return globalThis.crypto;
}
function randomBytes(length) {
    const bytes = new Uint8Array(length);
    getCrypto().getRandomValues(bytes);
    return bytes;
}
async function deriveKek(password, salt, params) {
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
    return getCrypto().subtle.importKey("raw", toArrayBuffer(keyBytes), { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
}
async function generateDek() {
    return getCrypto().subtle.generateKey({ name: "AES-GCM", length: 256 }, true, // extractable so we can wrap it
    ["encrypt", "decrypt"]);
}
async function encryptBytes(key, iv, plaintext) {
    const encrypted = await getCrypto().subtle.encrypt({ name: "AES-GCM", iv: toArrayBuffer(iv) }, key, toArrayBuffer(plaintext));
    return new Uint8Array(encrypted);
}
async function decryptBytes(key, iv, ciphertext) {
    const decrypted = await getCrypto().subtle.decrypt({ name: "AES-GCM", iv: toArrayBuffer(iv) }, key, toArrayBuffer(ciphertext));
    return new Uint8Array(decrypted);
}
export async function encryptFileForUpload(file, vaultPassword, params = DEFAULT_KDF_PARAMS) {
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
export async function decryptDownloadedFile(options) {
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
    const params = {
        memoryCost: metadata.kdfMemoryCost,
        timeCost: metadata.kdfTimeCost,
        parallelism: metadata.kdfParallelism,
        hashLength: metadata.kdfHashLength,
    };
    // 1) Derive KEK from the vault password + stored salt/params.
    const kek = await deriveKek(vaultPassword, salt, params);
    // 2) Unwrap DEK (AES-GCM auth tag verifies correctness).
    let rawDek;
    try {
        rawDek = await decryptBytes(kek, wrapIv, wrappedDek);
    }
    catch {
        throw new Error("Could not unlock file key. The vault password may be incorrect.");
    }
    // 3) Import DEK and decrypt file bytes (AES-GCM verifies integrity).
    let dek;
    try {
        dek = await getCrypto().subtle.importKey("raw", toArrayBuffer(rawDek), { name: "AES-GCM" }, false, ["decrypt"]);
    }
    catch {
        throw new Error("Invalid file encryption key.");
    }
    let plaintext;
    try {
        plaintext = await decryptBytes(dek, iv, ciphertext);
    }
    catch {
        throw new Error("Decryption failed. The file may be corrupted or the encryption metadata is invalid.");
    }
    return {
        bytes: plaintext,
        fileName: metadata.originalName || "download",
        mimeType: metadata.mimeType || "application/octet-stream",
    };
}

// ---------------------------------------------------------------------------
// File sharing
// A shared file keeps its original AES-256-GCM ciphertext. Only its DEK is
// re-wrapped, with a fresh random 256-bit sharing key. That sharing key is the
// secret in the URL fragment - it is never sent to the server as part of a URL.
// ---------------------------------------------------------------------------

export function bytesToHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function hexToBytes(hex) {
  if (typeof hex !== "string" || hex.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(hex)) {
    throw new Error("Invalid hex value.");
  }
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

/** Fresh 256-bit sharing key (hex) from the secure random generator. */
export function generateSharingSecret() {
  return bytesToHex(randomBytes(32));
}

/** Unlocks the file's DEK with the owner's vault password (Argon2id + AES-GCM). */
export async function unwrapFileKey(fileMetadata, vaultPassword) {
  if (!vaultPassword) {
    throw new Error("Vault password is required.");
  }

  const salt = base64ToBytes(fileMetadata.salt);
  const wrapIv = base64ToBytes(fileMetadata.wrapIv);
  const wrappedDek = base64ToBytes(fileMetadata.wrappedDek);
  const params = {
    memoryCost: fileMetadata.kdfMemoryCost,
    timeCost: fileMetadata.kdfTimeCost,
    parallelism: fileMetadata.kdfParallelism,
    hashLength: fileMetadata.kdfHashLength,
  };

  const kek = await deriveKek(vaultPassword, salt, params);

  try {
    return await decryptBytes(kek, wrapIv, wrappedDek);
  } catch {
    throw new Error("Could not unlock the file key. Check your vault password.");
  }
}

/** Wraps the file's DEK with the sharing key (AES-256-GCM, unique IV). */
export async function wrapFileKeyForSharing(rawFileKey, sharingSecret) {
  const sharingKey = await getCrypto().subtle.importKey(
    "raw",
    hexToBytes(sharingSecret),
    { name: "AES-GCM" },
    false,
    ["encrypt"]
  );

  const wrapIv = randomBytes(12); // never reused: one wrapping per IV
  const wrapped = await encryptBytes(sharingKey, wrapIv, rawFileKey);

  return {
    wrappedFileKey: bytesToBase64(wrapped),
    wrapIv: bytesToBase64(wrapIv),
  };
}

/** Recipient side: unwraps the file key with the sharing secret, then decrypts the file. */
export async function decryptSharedFile({
  ciphertext,
  iv,
  wrappedFileKey,
  wrapIv,
  sharingSecret,
  fileName,
  mimeType,
}) {
  let sharingKey;
  try {
    sharingKey = await getCrypto().subtle.importKey(
      "raw",
      hexToBytes(sharingSecret),
      { name: "AES-GCM" },
      false,
      ["decrypt"]
    );
  } catch {
    throw new Error("The sharing secret in this link is invalid.");
  }

  let rawDek;
  try {
    rawDek = await decryptBytes(
      sharingKey,
      base64ToBytes(wrapIv),
      base64ToBytes(wrappedFileKey)
    );
  } catch {
    throw new Error("Could not unlock the shared file key. The link may be invalid.");
  }

  const dek = await getCrypto().subtle.importKey(
    "raw",
    toArrayBuffer(rawDek),
    { name: "AES-GCM" },
    false,
    ["decrypt"]
  );

  let plaintext;
  try {
    plaintext = await decryptBytes(dek, base64ToBytes(iv), ciphertext);
  } catch {
    throw new Error("Decryption failed. The file may be corrupted.");
  }

  return {
    bytes: plaintext,
    fileName: fileName || "download",
    mimeType: mimeType || "application/octet-stream",
  };
}
