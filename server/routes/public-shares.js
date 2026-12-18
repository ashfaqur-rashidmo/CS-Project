import express from "express";
import Share from "../models/Share.js";
import VaultFile from "../models/VaultFile.js";
import { getBucket } from "../storage.js";
import mongoose from "mongoose";

// Public routes: a recipient with the complete sharing link does not need an
// account. Only the data needed to download and decrypt the file is exposed.
const router = express.Router();

const SHARE_ID_PATTERN = /^[a-f0-9]{32}$/;

// Finds the share and enforces existence, revocation, and expiration.
async function findActiveShare(shareId) {
  if (!SHARE_ID_PATTERN.test(shareId)) {
    return { status: 404, error: "Share not found." };
  }

  const share = await Share.findOne({ shareId });
  if (!share) {
    return { status: 404, error: "Share not found." };
  }
  if (share.revokedAt) {
    return { status: 410, error: "This sharing link was revoked." };
  }
  if (share.expiresAt && share.expiresAt <= new Date()) {
    return { status: 410, error: "This sharing link has expired." };
  }

  const file = await VaultFile.findById(share.fileId);
  if (!file) {
    return { status: 404, error: "The shared file no longer exists." };
  }

  return { share, file };
}

// GET /api/share/:shareId - metadata needed by the recipient page.
router.get("/:shareId", async (req, res, next) => {
  try {
    const result = await findActiveShare(req.params.shareId);
    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }

    const { share, file } = result;

    // Only share-specific fields - never the owner, the email address, or the
    // owner's vault key material.
    return res.json({
      share: {
        shareId: share.shareId,
        fileName: file.originalName,
        mimeType: file.mimeType,
        sizeBytes: file.sizeBytes,
        iv: file.iv,
        wrappedFileKey: share.wrappedFileKey,
        wrapIv: share.wrapIv,
        algorithm: share.algorithm,
        expiresAt: share.expiresAt,
      },
    });
  } catch (error) {
    return next(error);
  }
});

// GET /api/share/:shareId/download - the encrypted file bytes.
router.get("/:shareId/download", async (req, res, next) => {
  try {
    const result = await findActiveShare(req.params.shareId);
    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }

    const { file } = result;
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
      if (res.headersSent) return next(error);
      return res.status(500).json({ error: "Could not read the encrypted file." });
    });

    return downloadStream.pipe(res);
  } catch (error) {
    return next(error);
  }
});

export default router;
