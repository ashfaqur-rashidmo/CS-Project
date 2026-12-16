import mongoose from "mongoose";

// Metadata for one encrypted file stored in GridFS.
// The actual encrypted bytes live in GridFS; this document points to them.
const vaultFileSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  originalName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 255,
  },
  mimeType: {
    type: String,
    required: true,
    default: "application/octet-stream",
    maxlength: 255,
  },
  sizeBytes: {
    type: Number,
    required: true,
    min: 0,
  },
  encryptedSizeBytes: {
    type: Number,
    required: true,
    min: 0,
  },
  // AES-GCM IV used to encrypt the file bytes (base64, 12 bytes when decoded).
  iv: {
    type: String,
    required: true,
  },
  // Salt used for client-side Argon2id key derivation (base64).
  salt: {
    type: String,
    required: true,
  },
  // Per-file data-encryption key (DEK) wrapped/encrypted with the password-derived KEK.
  wrappedDek: {
    type: String,
    required: true,
  },
  // IV used when wrapping the DEK (base64).
  wrapIv: {
    type: String,
    required: true,
  },
  kdfAlgorithm: {
    type: String,
    required: true,
    default: "argon2id",
  },
  kdfMemoryCost: {
    type: Number,
    required: true,
  },
  kdfTimeCost: {
    type: Number,
    required: true,
  },
  kdfParallelism: {
    type: Number,
    required: true,
  },
  kdfHashLength: {
    type: Number,
    required: true,
  },
  encryptionAlgorithm: {
    type: String,
    required: true,
    default: "AES-256-GCM",
  },
  // GridFS file id for the encrypted ciphertext bytes.
  gridFsId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    index: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

vaultFileSchema.index({ owner: 1, createdAt: -1 });

export default mongoose.model("VaultFile", vaultFileSchema);
