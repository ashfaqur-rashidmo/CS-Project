import { config as loadEnv } from "dotenv";

loadEnv();

import type { Server } from "node:http";

import express, { type Express } from "express";
import mongoose from "mongoose";

const DEFAULT_PORT = 3000;
const SERVER_SELECTION_TIMEOUT_MS = 10_000;

// Cached so concurrent/repeated calls share a single connection attempt.
let connectionPromise: Promise<typeof mongoose> | null = null;

mongoose.connection.on("error", (error: Error) => {
  console.error(`[mongodb] connection error: ${error.message}`);
});

mongoose.connection.on("disconnected", () => {
  console.warn("[mongodb] disconnected");
});

function getPort(): number {
  const raw = process.env.PORT;

  if (!raw) {
    return DEFAULT_PORT;
  }

  const port = Number(raw);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid PORT value: ${raw}`);
  }

  return port;
}

function getDatabaseUri(): string {
  const uri = process.env.MONGODB_URI?.trim();

  if (!uri) {
    throw new Error(
      "MONGODB_URI is not set. Add it to server/.env (see server/.env.example).",
    );
  }

  return uri;
}

/**
 * Connect to MongoDB. The connection is reused for the lifetime of the process.
 * The returned promise rejects when the database cannot be reached, so callers
 * can fail startup instead of continuing without a database.
 */
export async function connectDatabase(): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  const uri = getDatabaseUri();

  connectionPromise = mongoose
    .connect(uri, { serverSelectionTimeoutMS: SERVER_SELECTION_TIMEOUT_MS })
    .catch((error: unknown) => {
      // Allow a later retry after a failed attempt.
      connectionPromise = null;
      throw error;
    });

  return connectionPromise;
}

export async function disconnectDatabase(): Promise<void> {
  connectionPromise = null;

  if (mongoose.connection.readyState === 0) {
    return;
  }

  try {
    await mongoose.disconnect();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[mongodb] failed to disconnect: ${message}`);
    throw error;
  }
}

function createApp(): Express {
  const app = express();

  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  return app;
}

function registerShutdownHandlers(server: Server): void {
  let shuttingDown = false;

  const shutdown = (signal: NodeJS.Signals): void => {
    if (shuttingDown) {
      return;
    }

    shuttingDown = true;
    console.log(`[server] received ${signal}, shutting down`);

    server.close(async (error) => {
      if (error) {
        console.error(`[server] error while closing HTTP server: ${error.message}`);
      }

      try {
        await disconnectDatabase();
        process.exit(error ? 1 : 0);
      } catch {
        process.exit(1);
      }
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

async function start(): Promise<void> {
  const port = getPort();

  // Connect first so a missing/unreachable database stops the server from starting.
  await connectDatabase();
  console.log("[server] MongoDB connected");

  const app = createApp();
  const server = app.listen(port, () => {
    console.log(`[server] listening on http://localhost:${port}`);
  });

  registerShutdownHandlers(server);
}

if (require.main === module) {
  start().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[server] failed to start: ${message}`);
    process.exit(1);
  });
}
