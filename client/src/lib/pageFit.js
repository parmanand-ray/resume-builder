// One-page auto-fit ka "density" logic.
// Idea: resume hamesha ek A4 page me aana chahiye. Content zyada ho to pehle spacing
// (margins/gaps — Tailwind v4 ka --spacing variable) aur line-height kam karte hain,
// uske baad hi font chhota (CSS zoom) — aur font kabhi ~8.5pt se neeche nahi jaata.
// Phir bhi fit na ho to last fallback: poora page scale-down + builder me warning.

// Density levels — upar se neeche try hote hain, pehla jo fit ho jaaye wahi use hota hai.
//  spacing = Tailwind ke default 0.25rem ka multiplier
//  leading = "leading-relaxed" / "leading-snug" ki nayi value
//  zoom    = poore resume ka font + layout scale
export const FIT_LEVELS = [
  { spacing: 1, relaxed: 1.625, snug: 1.375, zoom: 1 },
  { spacing: 0.88, relaxed: 1.55, snug: 1.35, zoom: 1 },
  { spacing: 0.76, relaxed: 1.5, snug: 1.32, zoom: 1 },
  { spacing: 0.66, relaxed: 1.45, snug: 1.3, zoom: 1 },
  { spacing: 0.58, relaxed: 1.4, snug: 1.28, zoom: 1 },
  { spacing: 0.58, relaxed: 1.4, snug: 1.28, zoom: 0.96 },
  { spacing: 0.58, relaxed: 1.38, snug: 1.27, zoom: 0.92 },
  // Body text 13px * 0.875 ≈ 11.4px ≈ 8.5pt — isse chhota readable nahi rehta
  { spacing: 0.55, relaxed: 1.36, snug: 1.26, zoom: 0.875 },
];

// Level ko content wrapper pe apply karo (CSS variables + zoom).
// page = { width, height } px me; resume-fill wale sidebars poori page height tak stretch hote hain.
export const applyFitLevel = (el, level, page, extraZoom = 1, measuring = false) => {
  const zoom = level.zoom * extraZoom;
  el.style.setProperty("--spacing", `${0.25 * level.spacing}rem`);
  el.style.setProperty("--leading-relaxed", String(level.relaxed));
  el.style.setProperty("--leading-snug", String(level.snug));
  // Measure karte waqt sidebar ko stretch nahi karna — asli content height chahiye
  el.style.setProperty("--fill-h", measuring ? "0px" : `${page.height / zoom}px`);
  el.style.zoom = String(zoom);
  // Zoom ke baad bhi wrapper poore page ki width le (794px)
  el.style.width = `${page.width / zoom}px`;
};

// Builder warning ke liye: kaunse sections sabse zyada jagah le rahe hain (text length se andaaza)
const len = (...parts) => parts.filter(Boolean).join(" ").length;
export const sectionWeights = (data = {}) => {
  const w = {
    summary: len(data.professional_summary),
    experience: (data.experience || []).reduce((n, e) => n + len(e.position, e.company, e.description) + 60, 0),
    projects: (data.projects || []).reduce((n, p) => n + len(p.name, p.type, p.description) + 50, 0),
    education: (data.education || []).reduce((n, e) => n + len(e.degree, e.field, e.institution) + 40, 0),
    certifications: (data.certifications || []).reduce((n, c) => n + len(c.name, c.issuer) + 30, 0),
    skills: (data.skills || []).reduce((n, s) => n + s.length + 4, 0),
  };
  return Object.entries(w)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);
};
