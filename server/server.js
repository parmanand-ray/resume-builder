// ProResume AI — Express server ka entry point.
// Flow: env load -> security middlewares -> routes -> (optional) client build serve -> listen -> DB connect.
import express from "express";
import cors from "cors";
import helmet from "helmet";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import env from "./configs/env.js";
import connectDB, { disconnectDB, isDbConnected } from "./configs/db.js";
import userRouter from "./routes/userRoutes.js";
import resumeRouter from "./routes/resumeRoutes.js";
import aiRouter from "./routes/aiRoutes.js";
import { apiLimiter } from "./middlewares/rateLimiters.js";
import { apiNotFound, errorHandler, requireDb, sanitizeBody } from "./middlewares/common.js";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Render/Proxy ke peeche asli client IP mile (rate limit ke liye zaroori)
app.set("trust proxy", 1);
app.disable("x-powered-by");

// Security headers. CSP band hai kyunki client build Google Fonts / ImageKit images use karta hai.
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));

// CORS: CLIENT_URL env me diye origins + local dev origins allowed
const devOrigin = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
app.use(
  cors({
    origin(origin, cb) {
      // origin na ho = same-origin / curl / server-to-server
      if (!origin) return cb(null, true);
      const o = origin.replace(/\/$/, "");
      if (env.corsOrigins.includes(o) || (!env.isProd && devOrigin.test(o))) return cb(null, true);
      // CLIENT_URL set hi nahi hai to (purane deploy jaisa) sab allow — par warning ke saath
      if (env.corsOrigins.length === 0) return cb(null, true);
      return cb(new Error(`CORS: origin ${o} is not allowed`));
    },
  }),
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false, limit: "1mb" }));
app.use(sanitizeBody);

// Health check — Render ya uptime monitor ke liye
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", db: isDbConnected() ? "connected" : "disconnected", uptime: Math.round(process.uptime()) });
});

// Client ko batao kaunse optional features ON hain (AI, image upload)
app.get("/api/config", (req, res) => {
  res.json({ aiEnabled: env.aiEnabled, imageUploadEnabled: env.imageUploadEnabled });
});

app.use("/api", apiLimiter, requireDb);
app.use("/api/users", userRouter);
app.use("/api/resumes", resumeRouter);
app.use("/api/ai", aiRouter);
app.use("/api", apiNotFound);

// Agar client ka build (client/dist) maujood hai to wahi se serve karo — ek hi Render service me poora app.
const clientDist = path.resolve(__dirname, "../client/dist");
if (fs.existsSync(path.join(clientDist, "index.html"))) {
  app.use(express.static(clientDist, { maxAge: "1h", index: false }));
  // SPA fallback: /app, /view/:id jaise routes pe index.html
  app.get(/^\/(?!api\/).*/, (req, res) => res.sendFile(path.join(clientDist, "index.html")));
  console.log("[server] client/dist mila — frontend bhi isi server se serve hoga");
} else {
  app.get("/", (req, res) => res.send("ProResume AI API is running ✅"));
}

app.use(errorHandler);

const server = app.listen(env.port, () => {
  console.log(`[server] 🚀 Running on port ${env.port} (${env.isProd ? "production" : "development"})`);
  if (env.corsOrigins.length === 0) {
    console.warn("[server] ⚠️  CLIENT_URL set nahi hai — CORS sab origins allow kar raha hai. Production me CLIENT_URL set karo.");
  }
  console.log(`[server] AI: ${env.aiEnabled ? "ON" : "OFF"} | Image upload: ${env.imageUploadEnabled ? "ON" : "OFF"}`);
});

// Server listen hone ke baad DB connect (fail hua to retry hota rahega, crash-loop nahi)
connectDB();

// Graceful shutdown — Render deploy/restart pe connections saaf band hon
const shutdown = (signal) => {
  console.log(`[server] ${signal} mila, band kar rahe hain...`);
  server.close(async () => {
    await disconnectDB().catch(() => {});
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 5000).unref();
};
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

export default app;
