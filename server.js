// server.js
import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import { connectDB } from "./src/db.js";

import notesRoutes from "./src/routes/notes.js";
import aiRoutes from "./src/routes/ai.js";
import authRoutes from "./src/routes/auth.js";
import testAiRoutes from "./src/routes/testAi.js";

const app = express();

// Trust proxy for correct IPs behind Render
app.set("trust proxy", 1);

// Core middleware
app.use(helmet());
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(morgan("tiny"));

// CORS: allow localhost + deployed frontend via env
const LOCAL = "http://localhost:5173";
const FRONTEND = process.env.FRONTEND_URL; // e.g. https://ai-notes-frontend.vercel.apps
const allowed = [LOCAL, FRONTEND].filter(Boolean);

app.use(
  cors({
    origin(origin, cb) {
      if (!origin) return cb(null, true);
      if (allowed.includes(origin)) return cb(null, true);
      return cb(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

// Healthcheck for platform pings
app.get("/health", (_req, res) => res.json({ ok: true }));

// Rate limit AI endpoints
const aiLimiter = rateLimit({
  windowMs: 60_000,
  max: 6,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api/ai", aiLimiter);
app.use("/api/test-ai", aiLimiter);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/notes", notesRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/test-ai", testAiRoutes);

// Global error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ ok: false, error: "Server error" });
});

const PORT = process.env.PORT || 5000;

connectDB(process.env.MONGO_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 API on http://localhost:${PORT}`);
    });
  })
  .catch((e) => {
    console.error("Mongo connection failed:", e);
    process.exit(1);
  });
