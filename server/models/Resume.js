// Resume model — ek user ke multiple resumes ho sakte hain (userId se linked).
import mongoose from "mongoose";

// Ye constants client ke saath match hone chahiye
export const TEMPLATES = ["classic", "modern", "minimal", "minimal-image", "executive", "ats", "nova", "sidebar", "compact", "elegant", "timeline"];
export const SECTIONS = ["summary", "experience", "projects", "education", "certifications", "skills"];

const str = (max) => ({ type: String, default: "", trim: true, maxlength: max });

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, default: "Untitled Resume", trim: true, maxlength: 100 },
    // public = true ho tabhi /view/:id share link kaam karega
    public: { type: Boolean, default: false },
    template: { type: String, enum: TEMPLATES, default: "classic" },
    accent_color: {
      type: String,
      default: "#0F766E",
      match: [/^#[0-9a-fA-F]{6}$/, "Accent color must be in #RRGGBB format"],
    },
    // Sections kis order me resume pe dikhein (user drag/arrow se badal sakta hai)
    section_order: {
      type: [{ type: String, enum: SECTIONS }],
      default: () => [...SECTIONS],
    },
    professional_summary: str(2000),
    skills: [{ type: String, trim: true, maxlength: 60 }],
    personal_info: {
      image: str(500),
      full_name: str(100),
      profession: str(100),
      email: str(254),
      phone: str(40),
      linkedin: str(300),
      location: str(120),
      website: str(300),
    },
    experience: [
      {
        company: str(120),
        position: str(120),
        start_date: str(20),
        end_date: str(20),
        description: str(3000),
        is_current: { type: Boolean, default: false },
      },
    ],
    projects: [
      {
        name: str(120),
        description: str(2000),
        type: str(120),
        link: str(300),
      },
    ],
    education: [
      {
        institution: str(160),
        degree: str(120),
        field: str(120),
        graduation_date: str(20),
        gpa: str(20),
      },
    ],
    // Certifications / courses (naam, issuer, saal ya "YYYY-MM", optional link)
    certifications: [
      {
        name: str(160),
        issuer: str(120),
        date: str(20),
        link: str(300),
      },
    ],
  },
  { timestamps: true, minimize: false },
);

resumeSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const Resume = mongoose.model("Resume", resumeSchema);

export default Resume;
