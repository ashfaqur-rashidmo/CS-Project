import mongoose from "mongoose";

// GridFS bucket that stores the encrypted file bytes.
// Shared by the file routes and the public sharing routes.
export function getBucket() {
  const db = mongoose.connection.db;
  if (!db) {
    throw new Error("Database connection is not ready.");
  }
  return new mongoose.mongo.GridFSBucket(db, { bucketName: "vaultFiles" });
}
