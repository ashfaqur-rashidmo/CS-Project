import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import authRouter from "./routes/auth.js";
import dhRouter from "./routes/dh.js";
import filesRouter from "./routes/files.js";
import publicSharesRouter from "./routes/public-shares.js";
import sharesRouter from "./routes/shares.js";
import { validateOrigin } from "./middleware/validateOrigin.js";

const PORT = Number(process.env.PORT) || 8000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";

async function MongoDbConnect() {
  // 1. Connect to MongoDB before serving any request.
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log(`Connected to MongoDB (database: ${mongoose.connection.name})`);
  } catch (error) {
    console.error(
      "Could not connect to MongoDB. Check MONGODB_URI and that the database is running."
    );
    process.exit(1);
  }

  const app = express();

  // 2. Global middleware.
  // credentials: true lets the browser send the session cookie.
  app.use(cors({ origin: CLIENT_URL, credentials: true }));
  app.use(express.json());
  app.use(cookieParser());
  app.use(validateOrigin);

  // 3. Routes.
  app.get("/", (req, res) => {
    res.send("Secure File System!");
  });
  app.use("/api/auth", authRouter);
  app.use("/api/dh", dhRouter);
  app.use("/api/files", filesRouter);
  app.use("/api/shares", sharesRouter);
  app.use("/api/share", publicSharesRouter);

  // 4. Unknown routes.
  app.use((req, res) => {
    res.status(404).json({ error: "Route not found." });
  });

  // 5. Central error handler: details stay in the server log,
  // clients only get a generic message.
  app.use((error, req, res, next) => {
    console.error(error);
    res.status(500).json({ error: "Something went wrong." });
  });

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

MongoDbConnect();
