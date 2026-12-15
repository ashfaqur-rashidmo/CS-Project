import mongoose from "mongoose";

// One document per registered account.
// The plaintext password is never stored anywhere - only the Argon2id hash.
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 80,
  },
  email: {
    type: String,
    required: true,
    unique: true, // creates a unique index: two accounts cannot share an email
    lowercase: true,
    trim: true,
  },
  passwordHash: {
    type: String,
    required: true,
  },
  hashAlgorithm: {
    type: String,
    required: true,
    default: "Argon2id",
  },
  // Public keys are filled in later phases. Private keys never leave the browser.
  publicSigningKey: {
    type: String,
  },
  publicEncryptionKey: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("User", userSchema);
