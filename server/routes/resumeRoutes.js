// Resume routes — public view ke alawa sab pe login zaroori.
// Note: protect multer se PEHLE lagta hai, taaki bina login koi file upload na kar sake.
import express from "express";
import protect from "../middlewares/authMiddleware.js";
import upload from "../configs/multer.js";
import { validateId } from "../middlewares/common.js";
import {
  createResume,
  deleteResume,
  getResumeById,
  updateResume,
  getPublicResumeById,
  duplicateResume,
} from "../controllers/resumeController.js";

const resumeRouter = express.Router();

resumeRouter.post("/create", protect, createResume);
resumeRouter.put("/update", protect, upload.single("image"), updateResume);
resumeRouter.post("/duplicate/:resumeId", protect, validateId("resumeId"), duplicateResume);
resumeRouter.delete("/delete/:resumeId", protect, validateId("resumeId"), deleteResume);
resumeRouter.get("/get/:resumeId", protect, validateId("resumeId"), getResumeById);
resumeRouter.get("/public/:resumeId", validateId("resumeId"), getPublicResumeById);

export default resumeRouter;
