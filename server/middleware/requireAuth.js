import Session from "../models/Session.js";
import {
  SESSION_COOKIE_NAME,
  hashSessionToken,
} from "../auth/session.js";

// Reads the session cookie, finds the matching session, and attaches the
// user to the request. Rejects missing, unknown, or expired sessions.
// The user id always comes from the database session - never from the client.
export async function requireAuth(req, res, next) {
  try {
    const rawToken = req.cookies[SESSION_COOKIE_NAME];

    if (!rawToken) {
      return res.status(401).json({ error: "Not authenticated." });
    }

    const session = await Session.findOne({
      sessionTokenHash: hashSessionToken(rawToken),
    }).populate("userId");

    // The TTL index removes expired sessions eventually, but we also check
    // the date here so an expired session can never be used.
    if (!session || !session.userId || session.expiresAt <= new Date()) {
      return res.status(401).json({ error: "Not authenticated." });
    }

    req.user = session.userId;
    req.session = session;
    next();
  } catch (error) {
    next(error);
  }
}
