// Rate limiting — brute-force login aur AI ke mehenge calls ko rokne ke liye.
import { rateLimit } from "express-rate-limit";

const handler = (message) => (req, res) => res.status(429).json({ message });

// Login/register: 15 minute me max 20 try per IP
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: handler("Too many login attempts. Please try again in 15 minutes."),
});

// AI endpoints: 15 minute me max 30 request per IP
export const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: handler("AI usage limit reached. Please try again later."),
});

// Baaki poori API ke liye ek general limit (abuse se bachne ke liye)
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: handler("Too many requests. Please wait a minute and try again."),
});

// Forgot password: 15 minute me max 5 emails per IP (email spam se bachav)
export const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: handler("Too many password reset requests. Please try again in 15 minutes."),
});

// Reset link check + naya password set: 15 minute me max 20 per IP (token guessing se bachav)
export const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: handler("Too many attempts. Please try again in 15 minutes."),
});
