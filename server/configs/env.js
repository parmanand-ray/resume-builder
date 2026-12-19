// Saare environment variables yahin ek jagah load aur validate hote hain.
// Isse baaki files me process.env bikhra hua nahi rehta.
import dotenv from "dotenv";
import crypto from "node:crypto";

// quiet: true -> dotenv ke "injecting env" wale tips logs me nahi aayenge
dotenv.config({ quiet: true });

const isProd = process.env.NODE_ENV === "production";

// JWT_SECRET na ho to server crash nahi karega, lekin har restart pe
// naya random secret banega (sab users logout ho jayenge) — isliye bada warning.
let jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  jwtSecret = crypto.randomBytes(48).toString("hex");
  console.warn(
    "[env] ⚠️  JWT_SECRET set nahi hai — temporary random secret use ho raha hai. " +
      "Render/production me JWT_SECRET zaroor set karo, warna restart pe sab logout ho jayenge.",
  );
}

// CORS ke liye allowed origins: comma separated list (e.g. "https://a.com,https://b.com")
const corsOrigins = (process.env.CLIENT_URL || process.env.CORS_ORIGINS || "")
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""))
  .filter(Boolean);

const env = {
  isProd,
  port: Number(process.env.PORT) || 3000,
  mongoUri: (process.env.MONGODB_URI || "").trim(),
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  corsOrigins,
  // AI (OpenAI ya koi bhi OpenAI-compatible API, jaise Gemini/Groq/OpenRouter)
  ai: {
    apiKey: process.env.OPENAI_API_KEY || "",
    baseURL: process.env.OPENAI_BASE_URL || undefined,
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
  },
  // App ka public URL — reset password link isi se banta hai (APP_URL > CLIENT_URL ka pehla origin)
  appUrl: (process.env.APP_URL || corsOrigins[0] || `http://localhost:${Number(process.env.PORT) || 3000}`).replace(/\/$/, ""),
  // SMTP (forgot password emails) — sab set hon tabhi email jaayega
  smtp: {
    host: process.env.SMTP_HOST || "",
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    from: process.env.MAIL_FROM || process.env.SMTP_USER || "ProResume AI <no-reply@proresume.app>",
  },
  // ImageKit sirf profile photo upload ke liye chahiye
  imageKitPrivateKey: process.env.IMAGEKIT_PRIVATE_KEY || "",
};

// Feature flags — client inhe /api/config se padhta hai
env.aiEnabled = Boolean(env.ai.apiKey);
env.imageUploadEnabled = Boolean(env.imageKitPrivateKey);
env.mailEnabled = Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);

export default env;
