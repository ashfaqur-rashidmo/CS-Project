import express from "express";
import mongoose from "mongoose";
import Share from "../models/Share.js";
import VaultFile from "../models/VaultFile.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { isEmailConfigured, sendShareEmail } from "../email/sendShareEmail.js";

const router = express.Router();

// Every route here is for the signed-in owner.
router.use(requireAuth);

const SHARE_ID_PATTERN = /^[a-f0-9]{32}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BASE64_PATTERN = /^[A-Za-z0-9+/=]+$/;
// 256-bit sharing key as 64 hex characters.
const SHARING_SECRET_PATTERN = /^[a-f0-9]{64}$/;

function isBase64(value) {
  return typeof value === "string" && value.length > 0 && BASE64_PATTERN.test(value);
}

function getShareStatus(share) {
  if (share.revokedAt) return "revoked";
  if (share.expiresAt && share.expiresAt <= new Date()) return "expired";
  return "active";
}

// Fields the owner may see. Never the wrapped key material or the secret.
function toSafeShare(share) {
  const file = share.fileId?.originalName ? share.fileId : null;
  return {
    shareId: share.shareId,
    fileId: file ? file._id.toString() : share.fileId.toString(),
    fileName: file ? file.originalName : "Deleted file",
    recipientEmail: share.recipientEmail,
    createdAt: share.createdAt,
    expiresAt: share.expiresAt,
    revokedAt: share.revokedAt,
    emailStatus: share.emailStatus,
    emailSentAt: share.emailSentAt,
    status: getShareStatus(share),
  };
}

// The complete link is built here and sent by email. The secret is never
// stored or logged - it only lives in this request and in the email.
function buildShareUrl(shareId, sharingSecret) {
  const clientUrl = (process.env.CLIENT_URL || "http://localhost:3000").replace(/\/+$/, "");
  return `${clientUrl}/share/${shareId}#key=${sharingSecret}`;
}

async function deliverShareEmail({ share, file, sharingSecret }) {
  if (!isEmailConfigured()) {
    share.emailStatus = "not_configured";
    await share.save();
    return {
      status: "not_configured",
      error: "Email delivery is not configured on the server.",
    };
  }

  try {
    await sendShareEmail({
      to: share.recipientEmail,
      shareUrl: buildShareUrl(share.shareId, sharingSecret),
      fileName: file.originalName,
      expiresAt: share.expiresAt,
    });
    share.emailStatus = "sent";
    share.emailSentAt = new Date();
    await share.save();
    return { status: "sent" };
  } catch {
    share.emailStatus = "failed";
    await share.save();
    return {
      status: "failed",
      error: "The sharing link was created, but the email could not be sent.",
    };
  }
}

// POST /api/shares - create a share and email the link.
router.post("/", async (req, res, next) => {
  try {
    const {
      shareId,
      fileId,
      recipientEmail,
      expiresAt,
      wrappedFileKey,
      wrapIv,
      sharingSecret,
    } = req.body ?? {};

    if (typeof shareId !== "string" || !SHARE_ID_PATTERN.test(shareId)) {
      return res.status(400).json({ error: "Invalid sharing id." });
    }
    if (typeof fileId !== "string" || !mongoose.Types.ObjectId.isValid(fileId)) {
      return res.status(400).json({ error: "Invalid file id." });
    }
    const email =
      typeof recipientEmail === "string" ? recipientEmail.trim().toLowerCase() : "";
    if (!EMAIL_PATTERN.test(email)) {
      return res.status(400).json({ error: "A valid recipient email is required." });
    }
    if (!isBase64(wrappedFileKey) || !isBase64(wrapIv)) {
      return res.status(400).json({ error: "Invalid wrapped key data." });
    }
    if (typeof sharingSecret !== "string" || !SHARING_SECRET_PATTERN.test(sharingSecret)) {
      return res.status(400).json({ error: "Invalid sharing secret." });
    }

    let expires = null;
    if (expiresAt) {
      expires = new Date(expiresAt);
      if (Number.isNaN(expires.getTime()) || expires <= new Date()) {
        return res.status(400).json({ error: "The expiration date must be in the future." });
      }
    }

    // Ownership check: only the owner of the file may share it.
    const file = await VaultFile.findOne({ _id: fileId, owner: req.user._id });
    if (!file) {
      return res.status(404).json({ error: "File not found." });
    }

    if (await Share.findOne({ shareId })) {
      return res.status(409).json({ error: "Sharing id already exists." });
    }

    const share = await Share.create({
      shareId,
      ownerId: req.user._id,
      fileId: file._id,
      recipientEmail: email,
      wrappedFileKey,
      wrapIv,
      expiresAt: expires,
    });

    const delivery = await deliverShareEmail({ share, file, sharingSecret });
    await share.populate("fileId", "originalName");

    return res.status(201).json({
      share: toSafeShare(share),
      emailStatus: delivery.status,
      emailError: delivery.error,
    });
  } catch (error) {
    return next(error);
  }
});

// GET /api/shares - the owner's sharing records.
router.get("/", async (req, res, next) => {
  try {
    const shares = await Share.find({ ownerId: req.user._id })
      .sort({ createdAt: -1 })
      .populate("fileId", "originalName");
    return res.json({ shares: shares.map(toSafeShare) });
  } catch (error) {
    return next(error);
  }
});

// POST /api/shares/:shareId/email - retry delivery.
// The client may re-wrap the file key with a new sharing key (the old secret
// is gone after the dialog closes), so the secret is only ever in transit.
router.post("/:shareId/email", async (req, res, next) => {
  try {
    const { shareId } = req.params;
    const { sharingSecret, wrappedFileKey, wrapIv } = req.body ?? {};

    if (!SHARE_ID_PATTERN.test(shareId)) {
      return res.status(400).json({ error: "Invalid sharing id." });
    }
    if (typeof sharingSecret !== "string" || !SHARING_SECRET_PATTERN.test(sharingSecret)) {
      return res.status(400).json({ error: "Invalid sharing secret." });
    }

    const share = await Share.findOne({ shareId, ownerId: req.user._id });
    if (!share) {
      return res.status(404).json({ error: "Share not found." });
    }
    if (getShareStatus(share) !== "active") {
      return res.status(400).json({ error: "This sharing link is no longer active." });
    }

    const file = await VaultFile.findOne({ _id: share.fileId, owner: req.user._id });
    if (!file) {
      return res.status(404).json({ error: "File not found." });
    }

    if (wrappedFileKey !== undefined || wrapIv !== undefined) {
      if (!isBase64(wrappedFileKey) || !isBase64(wrapIv)) {
        return res.status(400).json({ error: "Invalid wrapped key data." });
      }
      share.wrappedFileKey = wrappedFileKey;
      share.wrapIv = wrapIv;
      await share.save();
    }

    const delivery = await deliverShareEmail({ share, file, sharingSecret });
    return res.json({ emailStatus: delivery.status, emailError: delivery.error });
  } catch (error) {
    return next(error);
  }
});

// DELETE /api/shares/:shareId - revoke a sharing link.
router.delete("/:shareId", async (req, res, next) => {
  try {
    const { shareId } = req.params;
    if (!SHARE_ID_PATTERN.test(shareId)) {
      return res.status(400).json({ error: "Invalid sharing id." });
    }

    const share = await Share.findOne({ shareId, ownerId: req.user._id });
    if (!share) {
      return res.status(404).json({ error: "Share not found." });
    }

    share.revokedAt = new Date();
    await share.save();

    return res.json({ message: "Sharing link revoked." });
  } catch (error) {
    return next(error);
  }
});

export default router;
