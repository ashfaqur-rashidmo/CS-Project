import express from "express";
import multer from "multer";
import mongoose from "mongoose";
import { Readable } from "node:stream";
import VaultFile from "../models/VaultFile.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = express.Router();

// All file routes require a valid authenticated session.
router.use(requireAuth);

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_BYTES, files: 1, fields: 20 },
});

function getBucket() {
  const db = mongoose.connection.db;
  if (!db) {
    throw new Error("Database connection is not ready.");
  }
  return new mongoose.mongo.GridFSBucket(db, { bucketName: "vaultFiles" });
}

function toSafeFile(file) {
  return {
    id: file._id,
    originalName: file.originalName,
    mimeType: file.mimeType,
    sizeBytes: file.sizeBytes,
    encryptedSizeBytes: file.encryptedSizeBytes,
    iv: file.iv,
    salt: file.salt,
    wrappedDek: file.wrappedDek,
    wrapIv: file.wrapIv,
    kdfAlgorithm: file.kdfAlgorithm,
    kdfMemoryCost: file.kdfMemoryCost,
    kdfTimeCost: file.kdfTimeCost,
    kdfParallelism: file.kdfParallelism,
    kdfHashLength: file.kdfHashLength,
    encryptionAlgorithm: file.encryptionAlgorithm,
    createdAt: file.createdAt,
  };
}

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function parsePositiveInt(value, name) {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) {
    throw new Error(`${name} must be a positive integer.`);
  }
  return n;
}

function parseNonNegativeInt(value, name) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0) {
    throw new Error(`${name} must be a non-negative integer.`);
  }
  return n;
}

function isBase64(value) {
  return typeof value === "string" && value.length > 0 && /^[A-Za-z0-9+/=]+$/.test(value);
}

function uploadCiphertextToGridFs({ buffer, originalName, ownerId }) {
  const bucket = getBucket();
  const filename = `${ownerId.toString()}-${Date.now()}-${originalName || "encrypted.bin"}`;

  return new Promise((resolve, reject) => {
    const uploadStream = bucket.openUploadStream(filename, {
      contentType: "application/octet-stream",
      metadata: { owner: ownerId.toString(), kind: "encrypted-file" },
    });

    Readable.from(buffer)
      .pipe(uploadStream)
      .on("error", reject)
      .on("finish", () => resolve(uploadStream.id));
  });
}

function deleteGridFsFile(gridFsId) {
  const bucket = getBucket();
  return bucket.delete(new mongoose.Types.ObjectId(gridFsId));
}

// POST /api/files/upload
// Accepts multipart/form-data: metadata fields + encrypted file blob ("ciphertext").
router.post("/upload", (req, res, next) => {
  upload.single("ciphertext")(req, res, async (err) => {
    if (err) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({ error: "File is too large. Maximum size is 50 MB." });
      }
      return res.status(400).json({ error: "Invalid upload request." });
    }

    let uploadedGridFsId = null;

    try {
      const fileBuffer = req.file?.buffer;
      if (!fileBuffer || fileBuffer.length === 0) {
        return res.status(400).json({ error: "Encrypted file data is required." });
      }

      const originalName =
        typeof req.body.originalName === "string" ? req.body.originalName.trim() : "";
      const mimeType =
        typeof req.body.mimeType === "string" && req.body.mimeType.trim()
          ? req.body.mimeType.trim()
          : "application/octet-stream";
      const encryptionAlgorithm =
        typeof req.body.encryptionAlgorithm === "string"
          ? req.body.encryptionAlgorithm.trim()
          : "";
      const kdfAlgorithm =
        typeof req.body.kdfAlgorithm === "string" ? req.body.kdfAlgorithm.trim() : "";

      const iv = req.body.iv;
      const salt = req.body.salt;
      const wrappedDek = req.body.wrappedDek;
      const wrapIv = req.body.wrapIv;

      if (!originalName) {
        return res.status(400).json({ error: "Original file name is required." });
      }
      if (originalName.length > 255) {
        return res.status(400).json({ error: "File name is too long." });
      }
      if (encryptionAlgorithm !== "AES-256-GCM") {
        return res.status(400).json({ error: "Unsupported encryption algorithm." });
      }
      if (kdfAlgorithm !== "argon2id") {
        return res.status(400).json({ error: "Unsupported KDF algorithm." });
      }
      if (!isBase64(iv) || !isBase64(salt) || !isBase64(wrappedDek) || !isBase64(wrapIv)) {
        return res.status(400).json({ error: "Missing or invalid encryption metadata." });
      }

      const sizeBytes = parseNonNegativeInt(req.body.sizeBytes, "sizeBytes");
      const kdfMemoryCost = parsePositiveInt(req.body.kdfMemoryCost, "kdfMemoryCost");
      const kdfTimeCost = parsePositiveInt(req.body.kdfTimeCost, "kdfTimeCost");
      const kdfParallelism = parsePositiveInt(req.body.kdfParallelism, "kdfParallelism");
      const kdfHashLength = parsePositiveInt(req.body.kdfHashLength, "kdfHashLength");

      // Store encrypted bytes in GridFS.
      uploadedGridFsId = await uploadCiphertextToGridFs({
        buffer: fileBuffer,
        originalName,
        ownerId: req.user._id,
      });

      const vaultFile = await VaultFile.create({
        owner: req.user._id,
        originalName,
        mimeType,
        sizeBytes,
        encryptedSizeBytes: fileBuffer.length,
        iv,
        salt,
        wrappedDek,
        wrapIv,
        kdfAlgorithm,
        kdfMemoryCost,
        kdfTimeCost,
        kdfParallelism,
        kdfHashLength,
        encryptionAlgorithm,
        gridFsId: uploadedGridFsId,
      });

      return res.status(201).json({ file: toSafeFile(vaultFile) });
    } catch (error) {
      // Avoid orphaned GridFS blobs if metadata save fails.
      if (uploadedGridFsId) {
        try {
          await deleteGridFsFile(uploadedGridFsId);
        } catch {
          // best-effort cleanup
        }
      }
      if (error instanceof Error && /must be/.test(error.message)) {
        return res.status(400).json({ error: error.message });
      }
      return next(error);
    }
  });
});

// GET /api/files
router.get("/", async (req, res, next) => {
  try {
    const files = await VaultFile.find({ owner: req.user._id })
      .sort({ createdAt: -1 })
      .select("-__v");

    return res.json({ files: files.map(toSafeFile) });
  } catch (error) {
    return next(error);
  }
});

// GET /api/files/:id  (metadata)
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid file id." });
    }

    const file = await VaultFile.findOne({ _id: id, owner: req.user._id });
    if (!file) {
      return res.status(404).json({ error: "File not found." });
    }

    return res.json({ file: toSafeFile(file) });
  } catch (error) {
    return next(error);
  }
});

// GET /api/files/:id/download  (encrypted ciphertext bytes)
router.get("/:id/download", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid file id." });
    }

    const file = await VaultFile.findOne({ _id: id, owner: req.user._id });
    if (!file) {
      return res.status(404).json({ error: "File not found." });
    }

    const bucket = getBucket();
    const gridId = new mongoose.Types.ObjectId(file.gridFsId);
    const [gridFile] = await bucket.find({ _id: gridId }).toArray();
    if (!gridFile) {
      return res.status(404).json({ error: "Encrypted file data not found." });
    }

    res.setHeader("Content-Type", "application/octet-stream");
    res.setHeader("Content-Length", String(gridFile.length));
    res.setHeader("Cache-Control", "no-store");

    const downloadStream = bucket.openDownloadStream(gridId);
    downloadStream.on("error", (error) => {
      // If headers were already sent, delegate to Express error handling.
      if (res.headersSent) return next(error);
      return res.status(500).json({ error: "Could not read encrypted file." });
    });

    return downloadStream.pipe(res);
  } catch (error) {
    return next(error);
  }
});

// DELETE /api/files/:id
router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid file id." });
    }

    const file = await VaultFile.findOne({ _id: id, owner: req.user._id });
    if (!file) {
      return res.status(404).json({ error: "File not found." });
    }

    // Delete metadata first? Better delete blob then metadata; but if blob missing, still remove metadata.
    try {
      await deleteGridFsFile(file.gridFsId);
    } catch (error) {
      // If the blob is already missing, continue to remove stale metadata.
      const msg = error instanceof Error ? error.message : "";
      if (!msg.toLowerCase().includes("not found")) {
        throw error;
      }
    }

    await VaultFile.deleteOne({ _id: file._id, owner: req.user._id });

    return res.json({ message: "File deleted." });
  } catch (error) {
    return next(error);
  }
});

export default router;
