import crypto from "node:crypto";
import Session from "../models/Session.js";

export const SESSION_COOKIE_NAME = "vault_session";
export const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

// Session tokens are long random values (256 bits), so a fast hash is enough.
// This is NOT password hashing - passwords must use Argon2id.
export function hashSessionToken(rawToken) {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

// Creates a session document and returns the raw token for the cookie.
// The raw token is returned to the caller once; the database only ever
// sees its SHA-256 hash.
export async function createSession(userId) {
  const rawToken = crypto.randomBytes(32).toString("hex"); // cryptographically secure
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  await Session.create({
    userId,
    sessionTokenHash: hashSessionToken(rawToken),
    expiresAt,
  });

  return { rawToken, expiresAt };
}

// Cookie attributes shared by register, login, and logout.
export function sessionCookieOptions(expiresAt) {
  return {
    // JavaScript in the page cannot read the cookie (protects against XSS theft).
    httpOnly: true,
    // Only sent over HTTPS in production; plain HTTP locally in development.
    secure: process.env.NODE_ENV === "production",
    // Not sent on cross-site requests, which blocks most CSRF attacks.
    sameSite: "lax",
    expires: expiresAt,
    path: "/",
  };
}
