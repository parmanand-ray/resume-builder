// App-wide constants — templates, sections aur accent colors.
// Note: TEMPLATES/SECTIONS ki ids server ke Resume model se match honi chahiye.

export const TEMPLATES = [
  { id: "classic", name: "Classic", tag: "Timeless", description: "Centered header, serif headings — safe for every industry." },
  { id: "modern", name: "Modern", tag: "Popular", description: "Bold colored header with clean sections and skill pills." },
  { id: "minimal", name: "Minimal", tag: "Clean", description: "Lots of white space, light typography, content first." },
  { id: "minimal-image", name: "Photo", tag: "Personal", description: "Two columns with a profile photo and sidebar." },
  { id: "executive", name: "Executive", tag: "New", description: "Tinted sidebar for contact & skills, strong hierarchy." },
  { id: "ats", name: "ATS Pro", tag: "New · ATS", description: "Plain single column, standard headings — parses perfectly." },
];

export const SECTIONS = {
  summary: "Summary",
  experience: "Experience",
  projects: "Projects",
  education: "Education",
  certifications: "Certifications",
  skills: "Skills",
};
export const DEFAULT_SECTION_ORDER = ["summary", "experience", "projects", "education", "certifications", "skills"];

// Print me achhe dikhne wale, readable accent colors (bahut light colors hata diye)
export const ACCENT_COLORS = [
  { name: "Emerald", value: "#059669" },
  { name: "Teal", value: "#0F766E" },
  { name: "Blue", value: "#2563EB" },
  { name: "Indigo", value: "#4F46E5" },
  { name: "Violet", value: "#7C3AED" },
  { name: "Rose", value: "#E11D48" },
  { name: "Orange", value: "#EA580C" },
  { name: "Amber", value: "#B45309" },
  { name: "Slate", value: "#334155" },
  { name: "Black", value: "#111827" },
];

export const EMPTY_RESUME = {
  _id: "",
  title: "",
  personal_info: {
    full_name: "",
    profession: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    website: "",
    image: "",
  },
  professional_summary: "",
  experience: [],
  education: [],
  projects: [],
  certifications: [],
  skills: [],
  template: "classic",
  accent_color: "#0F766E",
  section_order: DEFAULT_SECTION_ORDER,
  public: false,
};
