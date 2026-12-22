// App-wide constants — templates, sections aur accent colors.
// Note: TEMPLATES/SECTIONS ki ids server ke Resume model se match honi chahiye.

// tag = chhota label (picker / landing page pe), layout = "One column" ya "Two-column"
export const TEMPLATES = [
  { id: "nova", name: "Nova", tag: "New · ATS-friendly", layout: "One column", description: "Left accent rule, bold name and crisp section lines." },
  { id: "sidebar", name: "Sidebar", tag: "New · Two-column", layout: "Two-column", description: "Skills, education and certifications in a tinted side column." },
  { id: "compact", name: "Compact Tech", tag: "New · Dense", layout: "One column", description: "Tight, developer-focused layout with a monospace tech stack." },
  { id: "elegant", name: "Elegant", tag: "New · Serif", layout: "One column", description: "Serif headings and a centered header for a refined look." },
  { id: "timeline", name: "Timeline", tag: "New · Timeline", layout: "One column", description: "Experience and education on a clean vertical timeline." },
  { id: "classic", name: "Classic", tag: "Timeless", layout: "One column", description: "Centered header, serif headings — safe for every industry." },
  { id: "modern", name: "Modern", tag: "Popular", layout: "One column", description: "Bold colored header with clean sections and skill pills." },
  { id: "minimal", name: "Minimal", tag: "Clean", layout: "One column", description: "Lots of white space, light typography, content first." },
  { id: "minimal-image", name: "Photo", tag: "Two-column", layout: "Two-column", description: "Two columns with a profile photo and sidebar." },
  { id: "executive", name: "Executive", tag: "Two-column", layout: "Two-column", description: "Tinted sidebar for contact & skills, strong hierarchy." },
  { id: "ats", name: "ATS Pro", tag: "ATS-friendly", layout: "One column", description: "Plain single column, standard headings — parses perfectly." },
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

// ATS Checker -> builder import: parsed text sessionStorage me is key pe rakha jaata hai
export const PENDING_IMPORT_KEY = "proresume:pendingImport";
