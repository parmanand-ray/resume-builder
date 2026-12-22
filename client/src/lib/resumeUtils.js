// Resume se related chhote helper functions.
import { DEFAULT_SECTION_ORDER, EMPTY_RESUME } from "./constants";

// "2024-05" -> "May 2024"
export const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const [year, month] = String(dateStr).split("-");
  if (!year || !month) return dateStr;
  const d = new Date(Number(year), Number(month) - 1);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short" });
};

export const dateRange = (start, end, isCurrent) => {
  const s = formatDate(start);
  const e = isCurrent ? "Present" : formatDate(end);
  if (!s && !e) return "";
  return [s, e].filter(Boolean).join(" – ");
};

// Description ko lines (bullets) me todo; "- " ya "• " jaise prefix hatao
export const toBullets = (text = "") =>
  String(text)
    .split("\n")
    .map((l) => l.replace(/^\s*[-•*–]\s*/, "").trim())
    .filter(Boolean);

// URL se https://www. hata ke chhota dikhana
export const prettyUrl = (url = "") => String(url).replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
export const hrefOf = (url = "") => (/^https?:\/\//.test(url) ? url : `https://${url}`);

// Server se aaya data adhoora ho sakta hai — defaults ke saath merge karo
export const normalizeResume = (r = {}) => ({
  ...EMPTY_RESUME,
  ...r,
  personal_info: { ...EMPTY_RESUME.personal_info, ...(r.personal_info || {}) },
  experience: r.experience || [],
  education: r.education || [],
  projects: r.projects || [],
  certifications: r.certifications || [],
  skills: r.skills || [],
  // Purane resumes me naye sections (jaise certifications) order me nahi honge — end me jod do
  section_order: (() => {
    const saved = (r.section_order || []).filter((k) => DEFAULT_SECTION_ORDER.includes(k));
    return [...saved, ...DEFAULT_SECTION_ORDER.filter((k) => !saved.includes(k))];
  })(),
});

export const initials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("") || "CV";

// Poore resume ka plain text — ATS keyword matching ke liye
export const resumeToText = (r) =>
  [
    r.personal_info?.full_name,
    r.personal_info?.profession,
    r.professional_summary,
    ...(r.skills || []),
    ...(r.experience || []).flatMap((e) => [e.position, e.company, e.description]),
    ...(r.projects || []).flatMap((p) => [p.name, p.type, p.description]),
    ...(r.education || []).flatMap((e) => [e.degree, e.field, e.institution]),
    ...(r.certifications || []).flatMap((c) => [c.name, c.issuer]),
  ]
    .filter(Boolean)
    .join("\n");
