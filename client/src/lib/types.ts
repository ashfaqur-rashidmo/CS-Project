// Shared UI types for the vault. These describe the data the backend
// will eventually return, so the pages can switch to real API data later.

export type FileCategory =
  | "document"
  | "image"
  | "video"
  | "audio"
  | "archive"
  | "code"
  | "other";

// Real file metadata returned by the backend.
export type VaultFileRecord = {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  encryptedSizeBytes: number;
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
  createdAt: string;
};

export type AlgorithmId =
  | "password-hashing"
  | "file-encryption"
  | "key-protection"
  | "file-digest"
  | "digital-signature"
  | "key-exchange";

export type SecurityAlgorithm = {
  id: AlgorithmId;
  purpose: string;
  name: string;
  description: string;
  location: string;
  status: "Planned" | "In progress" | "Implemented";
};

// Safe user fields returned by the auth API. Never contains passwordHash.
export type AuthUser = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  publicSigningKey: string | null;
  publicEncryptionKey: string | null;
};
