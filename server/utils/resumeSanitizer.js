// Client (ya AI) se aaya resume data yahan whitelist hota hai.
// Sirf allowed fields bachte hain — userId/_id jaise fields kabhi overwrite nahi ho sakte.
import { SECTIONS, TEMPLATES } from "../models/Resume.js";

const s = (v, max) => (typeof v === "string" ? v.slice(0, max) : v == null ? "" : String(v).slice(0, max));
const pickStrings = (obj, spec) => {
  const out = {};
  for (const [key, max] of Object.entries(spec)) {
    if (obj && obj[key] !== undefined) out[key] = s(obj[key], max);
  }
  return out;
};
const arr = (v, max = 50) => (Array.isArray(v) ? v.slice(0, max) : []);

const PERSONAL = { full_name: 100, profession: 100, email: 254, phone: 40, linkedin: 300, location: 120, website: 300 };
const EXPERIENCE = { company: 120, position: 120, start_date: 20, end_date: 20, description: 3000 };
const PROJECT = { name: 120, description: 2000, type: 120, link: 300 };
const CERTIFICATION = { name: 160, issuer: 120, date: 20, link: 300 };
const EDUCATION = { institution: 160, degree: 120, field: 120, graduation_date: 20, gpa: 20 };

/**
 * Partial update support: jo field body me aaya hai sirf wahi return hoga.
 * @param {object} input - raw resumeData
 * @param {{allowImage?: boolean}} opts - image URL sirf server khud set kare (ImageKit se)
 */
export const sanitizeResumeData = (input = {}, { allowImage = false } = {}) => {
  const out = {};
  if (!input || typeof input !== "object") return out;

  if (input.title !== undefined) out.title = s(input.title, 100).trim() || "Untitled Resume";
  if (input.public !== undefined) out.public = Boolean(input.public);
  if (input.template !== undefined && TEMPLATES.includes(input.template)) out.template = input.template;
  if (typeof input.accent_color === "string" && /^#[0-9a-fA-F]{6}$/.test(input.accent_color)) {
    out.accent_color = input.accent_color;
  }
  if (Array.isArray(input.section_order)) {
    // Sirf valid aur unique sections; jo missing hain unhe end me jod do
    const valid = [...new Set(input.section_order.filter((x) => SECTIONS.includes(x)))];
    out.section_order = [...valid, ...SECTIONS.filter((x) => !valid.includes(x))];
  }
  if (input.professional_summary !== undefined) out.professional_summary = s(input.professional_summary, 2000);
  if (input.skills !== undefined) {
    out.skills = [...new Set(arr(input.skills, 60).map((x) => s(x, 60).trim()).filter(Boolean))];
  }
  if (input.personal_info !== undefined) {
    const pi = pickStrings(input.personal_info, PERSONAL);
    // Image: user khud koi bhi URL set na kar sake — sirf clear (""), purana https URL, ya server upload
    const img = input.personal_info?.image;
    if (allowImage && typeof img === "string") pi.image = s(img, 500);
    else if (img === "" || (typeof img === "string" && /^https:\/\/ik\.imagekit\.io\//.test(img))) pi.image = img;
    out.personal_info = pi;
  }
  if (input.experience !== undefined) {
    out.experience = arr(input.experience).map((e) => ({
      ...pickStrings(e, EXPERIENCE),
      is_current: Boolean(e?.is_current),
    }));
  }
  if (input.projects !== undefined) out.projects = arr(input.projects).map((p) => pickStrings(p, PROJECT));
  if (input.certifications !== undefined) {
    out.certifications = arr(input.certifications).map((c) => pickStrings(c, CERTIFICATION));
  }
  if (input.education !== undefined) out.education = arr(input.education).map((e) => pickStrings(e, EDUCATION));
  return out;
};
