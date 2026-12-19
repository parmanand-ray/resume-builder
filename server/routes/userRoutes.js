// User routes — register/login pe rate limit, baaki sab protected.
import express from "express";
import {
  registerUser,
  loginUser,
  getUserById,
  getUserResumes,
  forgotPassword,
  checkResetToken,
  resetPassword,
} from "../controllers/userController.js";
import protect from "../middlewares/authMiddleware.js";
import { authLimiter, forgotPasswordLimiter, resetPasswordLimiter } from "../middlewares/rateLimiters.js";

const userRouter = express.Router();

userRouter.post("/register", authLimiter, registerUser);
userRouter.post("/login", authLimiter, loginUser);
// Forgot password flow (rate limited)
userRouter.post("/forgot-password", forgotPasswordLimiter, forgotPassword);
userRouter.get("/reset-password/:token", resetPasswordLimiter, checkResetToken);
userRouter.post("/reset-password/:token", resetPasswordLimiter, resetPassword);
userRouter.get("/data", protect, getUserById);
userRouter.get("/resumes", protect, getUserResumes);

export default userRouter;
