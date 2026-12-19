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
  skills: "Skills",
};
export const DEFAULT_SECTION_ORDER = ["summary", "experience", "projects", "education", "skills"];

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
  skills: [],
  template: "classic",
  accent_color: "#0F766E",
  section_order: DEFAULT_SECTION_ORDER,
  public: false,
};

// Template thumbnails / landing page ke liye sample data
export const SAMPLE_RESUME = {
  ...EMPTY_RESUME,
  personal_info: {
    full_name: "Aarav Sharma",
    profession: "Full Stack Developer",
    email: "aarav@example.com",
    phone: "+91 98765 43210",
    location: "Bengaluru, India",
    linkedin: "linkedin.com/in/aarav",
    website: "aarav.dev",
    image: "",
  },
  professional_summary:
    "Full stack developer with 4+ years of experience building scalable web apps with React, Node.js and MongoDB. Passionate about clean architecture, performance and great user experience.",
  experience: [
    {
      company: "Nimbus Labs",
      position: "Senior Software Engineer",
      start_date: "2023-04",
      end_date: "",
      is_current: true,
      description:
        "Led a team of 5 to rebuild the customer dashboard, cutting load time by 45%\nDesigned REST APIs serving 2M+ requests per day\nIntroduced CI/CD pipelines, reducing release time from days to hours",
    },
    {
      company: "PixelCraft",
      position: "Software Engineer",
      start_date: "2021-01",
      end_date: "2023-03",
      is_current: false,
      description: "Built reusable React component library used across 6 products\nImproved test coverage from 40% to 85%",
    },
  ],
  projects: [
    { name: "ShopSphere", type: "E-commerce Platform", link: "", description: "MERN marketplace with payments, search and admin analytics." },
  ],
  education: [
    { institution: "IIT Patna", degree: "B.Tech", field: "Computer Science", graduation_date: "2020-06", gpa: "8.6" },
  ],
  skills: ["React", "Node.js", "TypeScript", "MongoDB", "AWS", "Docker", "System Design", "Leadership"],
};
