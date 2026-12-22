// Chhote reusable middlewares: DB check, ObjectId check, NoSQL-injection sanitize, error handler.
import mongoose from "mongoose";
import multer from "multer";
import { isDbConnected } from "../configs/db.js";
import env from "../configs/env.js";

// DB connected nahi hai to saaf 503 do — request hang nahi hogi
export const requireDb = (req, res, next) => {
  if (isDbConnected()) return next();
  return res.status(503).json({
    message: "The database is unavailable right now. Please try again shortly.",
    code: "DB_UNAVAILABLE",
  });
};

// URL param ka id valid Mongo ObjectId hona chahiye (warna CastError -> 500)
export const validateId = (param) => (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params[param])) {
    return res.status(400).json({ message: "Invalid id" });
  }
  next();
};

// Body me "$" ya "." se shuru hone wale keys hata do (Mongo operator injection se bachav)
const clean = (value, depth = 0) => {
  if (depth > 10 || value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map((v) => clean(v, depth + 1));
  for (const key of Object.keys(value)) {
    if (key.startsWith("$") || key.includes(".")) delete value[key];
    else value[key] = clean(value[key], depth + 1);
  }
  return value;
};
export const sanitizeBody = (req, res, next) => {
  if (req.body && typeof req.body === "object") clean(req.body);
  next();
};

// Unknown /api routes ke liye JSON 404
export const apiNotFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// Central error handler — production me internal error details leak nahi honge
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE" ? "Image must be smaller than 2MB" : err.message;
    return res.status(400).json({ message });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON body" });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ message: "Request is too large" });
  }
  if (err.name === "ValidationError") {
    const first = Object.values(err.errors || {})[0];
    return res.status(400).json({ message: first?.message || "Invalid data" });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid data format" });
  }
  if (err.message && /CORS/.test(err.message)) {
    return res.status(403).json({ message: err.message });
  }

  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error("[error]", err);
  res.status(status).json({
    message: status >= 500 && env.isProd ? "Server error. Please try again later." : err.message || "Server error",
  });
};
