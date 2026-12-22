// User related controllers: register, login, profile, user ke resumes.
import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import Resume from "../models/Resume.js";
import User from "../models/User.js";
import env from "../configs/env.js";
import { resetPasswordEmail, sendMail } from "../utils/mailer.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const generateToken = (userId) =>
  jwt.sign({ id: userId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

// Response me sirf safe fields bhejo (password kabhi nahi)
const publicUser = (u) => ({ _id: u._id, name: u.name, email: u.email, createdAt: u.createdAt });

// POST /api/users/register
export const registerUser = async (req, res, next) => {
  try {
    const name = String(req.body?.name || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }
    if (name.length > 60) return res.status(400).json({ message: "Name must be 60 characters or fewer" });
    if (!EMAIL_RE.test(email)) return res.status(400).json({ message: "Please enter a valid email" });
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ message: "Password must be at least 8 characters" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    const user = await User.create({ name, email, password });
    const token = generateToken(user._id);
    res.status(201).json({ message: "Account created — welcome! 🎉", token, user: publicUser(user) });
  } catch (error) {
    // Race condition me duplicate email -> unique index error (11000)
    if (error.code === 11000) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }
    next(error);
  }
};

// POST /api/users/login
export const loginUser = async (req, res, next) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");
    if (!email || !password) {
      return res.status(400).json({ message: "Please enter your email and password" });
    }
    // password select:false hai, isliye explicitly mangna padta hai
    const user = await User.findOne({ email }).select("+password");
    // Same message dono cases me — attacker ko pata na chale email exist karta hai ya nahi
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Incorrect email or password" });
    }
    const token = generateToken(user._id);
    res.status(200).json({ message: "Welcome back!", token, user: publicUser(user) });
  } catch (error) {
    next(error);
  }
};

// GET /api/users/data — logged-in user ki profile
export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
};

// GET /api/users/resumes — sirf is user ke resumes, latest pehle
export const getUserResumes = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ userId: req.userId }).sort({ updatedAt: -1 }).lean();
    res.status(200).json({ resumes: resumes.map(({ __v, ...r }) => r) });
  } catch (error) {
    next(error);
  }
};

// ---------------- Forgot / Reset password ----------------
const RESET_TTL_MS = 30 * 60 * 1000; // 30 minute
const GENERIC_RESET_MSG = "If an account with that email exists, a reset link has been sent.";
const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

// POST /api/users/forgot-password — hamesha same message (email exist karta hai ya nahi, pata na chale)
export const forgotPassword = async (req, res, next) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    if (!EMAIL_RE.test(email)) return res.status(400).json({ message: "Please enter a valid email" });

    const user = await User.findOne({ email });
    if (user) {
      // Naya random token; DB me sirf hash. Naya request purane token ko replace kar deta hai.
      const token = crypto.randomBytes(32).toString("hex");
      user.resetPasswordTokenHash = hashToken(token);
      user.resetPasswordExpires = new Date(Date.now() + RESET_TTL_MS);
      await user.save();

      const url = `${env.appUrl}/reset-password/${token}`;
      if (env.mailEnabled) {
        try {
          await sendMail({ to: user.email, ...resetPasswordEmail(user.name, url) });
        } catch (err) {
          // Email fail ho to bhi response generic hi rahega
          console.error("[mail] Reset email bhejne me error:", err.message);
        }
      } else if (!env.isProd) {
        // Local dev: SMTP nahi hai to link console me (testing ke liye)
        console.log(`[mail] SMTP configured nahi hai — DEV reset link (${user.email}): ${url}`);
      } else {
        // Production me token kabhi log nahi hota
        console.warn("[mail] ⚠️  Password reset request aayi lekin SMTP configured nahi hai — email nahi gaya. SMTP_* env vars set karo.");
      }
    }
    res.json({ message: GENERIC_RESET_MSG });
  } catch (error) {
    next(error);
  }
};

// Token se valid (expire na hua) user dhoondo
const findUserByResetToken = (token) => {
  if (!/^[a-f0-9]{64}$/.test(String(token || ""))) return null;
  return User.findOne({
    resetPasswordTokenHash: hashToken(token),
    resetPasswordExpires: { $gt: new Date() },
  }).select("+resetPasswordTokenHash +resetPasswordExpires");
};

// GET /api/users/reset-password/:token — page khulte hi bata do link valid hai ya nahi
export const checkResetToken = async (req, res, next) => {
  try {
    const user = await findUserByResetToken(req.params.token);
    if (!user) return res.status(400).json({ message: "This reset link is invalid or has expired.", code: "INVALID_TOKEN" });
    res.json({ valid: true });
  } catch (error) {
    next(error);
  }
};

// POST /api/users/reset-password/:token — naya password set karo (single-use token)
export const resetPassword = async (req, res, next) => {
  try {
    const password = String(req.body?.password || "");
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ message: "Password must be at least 8 characters" });
    }
    const user = await findUserByResetToken(req.params.token);
    if (!user) return res.status(400).json({ message: "This reset link is invalid or has expired.", code: "INVALID_TOKEN" });

    user.password = password; // pre("save") hook isse hash karega
    user.resetPasswordTokenHash = undefined; // token ek hi baar chalega
    user.resetPasswordExpires = undefined;
    await user.save();
    res.json({ message: "Password reset! Please log in with your new password." });
  } catch (error) {
    next(error);
  }
};
