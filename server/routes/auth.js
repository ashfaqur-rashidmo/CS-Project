import express from "express";
import User from "../models/User.js";
import Session from "../models/Session.js";
import { hashPassword, verifyPassword } from "../auth/password.js";
import {
  SESSION_COOKIE_NAME,
  createSession,
  hashSessionToken,
  sessionCookieOptions,
} from "../auth/session.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = express.Router();

// Matches the 8-character minimum used by the frontend.
const MIN_PASSWORD_LENGTH = 8;
// Long inputs are rejected, but passwords are never shortened.
const MAX_PASSWORD_LENGTH = 128;
const MAX_NAME_LENGTH = 80;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// The only user fields that are ever sent to the client.
// passwordHash and other internal fields are intentionally left out.
function toSafeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    publicSigningKey: user.publicSigningKey ?? null,
    publicEncryptionKey: user.publicEncryptionKey ?? null,
  };
}

// Reads registration fields safely (wrong types become empty values).
// Passwords are NOT trimmed or changed in any way.
function readRegistrationInput(body = {}) {
  return {
    name: typeof body.name === "string" ? body.name.trim() : "",
    email: typeof body.email === "string" ? body.email.trim().toLowerCase() : "",
    password: typeof body.password === "string" ? body.password : "",
  };
}

// Returns an error message, or null when the input is valid.
function validateRegistration({ name, email, password }) {
  if (!name) {
    return "Name is required.";
  }

  if (name.length > MAX_NAME_LENGTH) {
    return `Name must be at most ${MAX_NAME_LENGTH} characters.`;
  }

  if (!EMAIL_PATTERN.test(email)) {
    return "A valid email address is required.";
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }

  if (password.length > MAX_PASSWORD_LENGTH) {
    return `Password must be at most ${MAX_PASSWORD_LENGTH} characters.`;
  }

  return null;
}

// POST /api/auth/register
router.post("/register", async (req, res, next) => {
  try {
    const input = readRegistrationInput(req.body);

    const validationError = validateRegistration(input);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const existingUser = await User.findOne({ email: input.email });
    if (existingUser) {
      return res
        .status(409)
        .json({ error: "An account with this email already exists." });
    }

    // Only the Argon2id hash is stored - never the plaintext password.
    const passwordHash = await hashPassword(input.password);

    const user = await User.create({
      name: input.name,
      email: input.email,
      passwordHash,
      hashAlgorithm: "Argon2id",
    });

    const { rawToken, expiresAt } = await createSession(user._id);
    res.cookie(SESSION_COOKIE_NAME, rawToken, sessionCookieOptions(expiresAt));

    return res.status(201).json({ user: toSafeUser(user) });
  } catch (error) {
    // Two simultaneous registrations can still reach the unique email index.
    if (error?.code === 11000) {
      return res
        .status(409)
        .json({ error: "An account with this email already exists." });
    }
    next(error);
  }
});

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
  try {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    const password =
      typeof req.body?.password === "string" ? req.body.password : "";

    if (!EMAIL_PATTERN.test(email) || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    // Reject extreme lengths early to avoid unnecessary password hashing work.
    if (password.length > MAX_PASSWORD_LENGTH) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const user = await User.findOne({ email });
    const passwordIsValid = user
      ? await verifyPassword(user.passwordHash, password)
      : false;

    if (!user || !passwordIsValid) {
      // The same message for both cases, so attackers cannot learn
      // whether an email address is registered.
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const { rawToken, expiresAt } = await createSession(user._id);
    res.cookie(SESSION_COOKIE_NAME, rawToken, sessionCookieOptions(expiresAt));

    return res.json({ user: toSafeUser(user) });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/logout
router.post("/logout", async (req, res, next) => {
  try {
    const rawToken = req.cookies[SESSION_COOKIE_NAME];

    if (rawToken) {
      // Delete this session from the database so the cookie cannot be reused.
      await Session.deleteOne({ sessionTokenHash: hashSessionToken(rawToken) });
    }

    // Remove the cookie from the browser.
    res.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return res.json({ message: "Logged out." });
  } catch (error) {
    next(error);
  }
});

// GET /api/auth/me
router.get("/me", requireAuth, (req, res) => {
  return res.json({ user: toSafeUser(req.user) });
});

export default router;
