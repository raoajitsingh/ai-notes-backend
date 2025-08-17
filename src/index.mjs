import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { connectDB } from "./db.js";
import notesRoutes from "./routes/notes.js";
import aiRoutes from "./routes/ai.js";
import authRoutes from "./routes/auth.js";
import testAiRoutes from "./routes/testAi.js";

const app = express();
app.use(cors({ origin: ["http://localhost:5173"], credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(morgan("tiny"));

app.use("/api/auth", authRoutes);
app.use("/api/notes", notesRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/test-ai", testAiRoutes);

const port = process.env.PORT || 5000;
connectDB(process.env.MONGO_URI).then(() =>
  app.listen(port, () => console.log(`🚀 API on http://localhost:${port}`))
);
