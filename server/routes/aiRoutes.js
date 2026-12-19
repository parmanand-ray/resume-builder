// AI routes — login + rate limit dono zaroori (AI calls paid hote hain).
import express from "express";
import { enhanceJobDescription, enhanceProfessionalSummary, uploadResume } from "../controllers/aiController.js";
import protect from "../middlewares/authMiddleware.js";
import { aiLimiter } from "../middlewares/rateLimiters.js";

const aiRouter = express.Router();

aiRouter.post("/enhance-pro-sum", protect, aiLimiter, enhanceProfessionalSummary);
aiRouter.post("/enhance-job-desc", protect, aiLimiter, enhanceJobDescription);
aiRouter.post("/upload-resume", protect, aiLimiter, uploadResume);

export default aiRouter;
