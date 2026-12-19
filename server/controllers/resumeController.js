// Resume CRUD controllers. Har query me { userId: req.userId } lagta hai
// taaki koi user dusre ka resume na padh / badal / delete kar sake.
import { toFile } from "@imagekit/nodejs";
import mongoose from "mongoose";
import imageKit from "../configs/imageKit.js";
import Resume from "../models/Resume.js";
import { sanitizeResumeData } from "../utils/resumeSanitizer.js";

const MAX_RESUMES_PER_USER = 50;

// POST /api/resumes/create
export const createResume = async (req, res, next) => {
  try {
    const count = await Resume.countDocuments({ userId: req.userId });
    if (count >= MAX_RESUMES_PER_USER) {
      return res.status(400).json({ message: `Max ${MAX_RESUMES_PER_USER} resumes bana sakte ho` });
    }
    const title = String(req.body?.title || "").trim().slice(0, 100) || "Untitled Resume";
    const newResume = await Resume.create({ userId: req.userId, title });
    return res.status(201).json({ message: "Resume ban gaya", resume: newResume });
  } catch (error) {
    next(error);
  }
};

// POST /api/resumes/duplicate/:resumeId — apne resume ki copy banao
export const duplicateResume = async (req, res, next) => {
  try {
    const source = await Resume.findOne({ userId: req.userId, _id: req.params.resumeId }).lean();
    if (!source) return res.status(404).json({ message: "Resume nahi mila" });
    const count = await Resume.countDocuments({ userId: req.userId });
    if (count >= MAX_RESUMES_PER_USER) {
      return res.status(400).json({ message: `Max ${MAX_RESUMES_PER_USER} resumes bana sakte ho` });
    }
    // _id, timestamps hata ke nayi copy; copy hamesha private se shuru hoti hai
    const { _id, createdAt, updatedAt, __v, ...rest } = source;
    const copy = await Resume.create({
      ...rest,
      title: `${source.title} (Copy)`.slice(0, 100),
      public: false,
    });
    return res.status(201).json({ message: "Copy ban gayi", resume: copy });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/resumes/delete/:resumeId
export const deleteResume = async (req, res, next) => {
  try {
    const deleted = await Resume.findOneAndDelete({ userId: req.userId, _id: req.params.resumeId });
    if (!deleted) return res.status(404).json({ message: "Resume nahi mila" });
    return res.status(200).json({ message: "Resume delete ho gaya" });
  } catch (error) {
    next(error);
  }
};

// GET /api/resumes/get/:resumeId — sirf owner
export const getResumeById = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ userId: req.userId, _id: req.params.resumeId });
    if (!resume) return res.status(404).json({ message: "Resume nahi mila" });
    return res.status(200).json({ resume });
  } catch (error) {
    next(error);
  }
};

// PUT /api/resumes/update — JSON ya multipart (image ke saath) dono chalte hain
export const updateResume = async (req, res, next) => {
  try {
    const { resumeId, removeBackground } = req.body || {};
    let raw = req.body?.resumeData;

    if (!mongoose.isValidObjectId(resumeId)) {
      return res.status(400).json({ message: "Invalid resumeId" });
    }

    if (typeof raw === "string") {
      try {
        raw = JSON.parse(raw);
      } catch {
        return res.status(400).json({ message: "resumeData valid JSON nahi hai" });
      }
    }
    if (!raw || typeof raw !== "object") {
      return res.status(400).json({ message: "resumeData missing hai" });
    }

    // Pehle ownership check — dusre ka resume mila hi nahi to 404
    const resume = await Resume.findOne({ userId: req.userId, _id: resumeId });
    if (!resume) return res.status(404).json({ message: "Resume nahi mila" });

    const data = sanitizeResumeData(raw);

    // Profile photo upload (sirf jab ImageKit configured ho)
    if (req.file) {
      if (!imageKit) {
        return res.status(503).json({
          message: "Image upload abhi configured nahi hai (ImageKit key missing)",
          code: "IMAGE_UPLOAD_DISABLED",
        });
      }
      const file = await toFile(req.file.buffer, req.file.originalname || "resume.png");
      const wantsBgRemove = removeBackground === "yes" || removeBackground === "true";
      const uploaded = await imageKit.files.upload({
        file,
        fileName: `resume-${resume._id}.png`,
        folder: "user-resumes",
        transformation: {
          pre: "w-300,h-300,fo-face,z-0.75" + (wantsBgRemove ? ":e-bgremove" : ""),
        },
      });
      data.personal_info = { ...(data.personal_info || {}), image: uploaded.url };
    }

    // personal_info merge karo — warna image jaise fields chupchap mit jaate
    if (data.personal_info) {
      const current = resume.personal_info?.toObject?.() || {};
      data.personal_info = { ...current, ...data.personal_info };
    }

    resume.set(data);
    await resume.save(); // schema validators yahin chalte hain
    return res.status(200).json({ message: "Resume save ho gaya", resume });
  } catch (error) {
    next(error);
  }
};

// GET /api/resumes/public/:resumeId — bina login, sirf public resumes
export const getPublicResumeById = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.resumeId, public: true })
      .select("-userId -__v")
      .lean();
    if (!resume) return res.status(404).json({ message: "Resume nahi mila ya private hai" });
    return res.status(200).json({ resume });
  } catch (error) {
    next(error);
  }
};
