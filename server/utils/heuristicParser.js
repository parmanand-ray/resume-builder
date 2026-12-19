// AI key na ho tab bhi resume upload kaam kare — simple regex based parser.
// Ye perfect nahi hai, lekin contact info, skills aur summary jaisi basic cheezein nikaal leta hai.

const SECTION_HEADS = {
  summary: /^(professional\s+)?(summary|profile|objective|about\s+me)$/i,
  skills: /^(technical\s+|core\s+|key\s+)?skills(\s*&\s*\w+)?$/i,
  experience: /^(work\s+|professional\s+)?(experience|employment(\s+history)?)$/i,
  education: /^education(al\s+background)?$/i,
  projects: /^(personal\s+|academic\s+)?projects$/i,
};

export const parseResumeText = (text = "") => {
  const clean = String(text).replace(/\r/g, "").slice(0, 20000);
  const lines = clean
    .split(/\n|\s{3,}/)
    .map((l) => l.trim())
    .filter(Boolean);

  const email = clean.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)?.[0] || "";
  const phone = clean.match(/(\+?\d[\d\s().-]{8,}\d)/)?.[0]?.trim() || "";
  const linkedin = clean.match(/(https?:\/\/)?(www\.)?linkedin\.com\/[^\s,)]+/i)?.[0] || "";
  const website =
    clean.match(/https?:\/\/(?!(www\.)?linkedin\.com)[^\s,)]+/i)?.[0] ||
    clean.match(/(?:github\.com|[\w-]+\.(?:dev|io|me|vercel\.app|netlify\.app))\/?[^\s,)]*/i)?.[0] ||
    "";

  // Naam: pehli line jo email/phone/url na ho aur 2-4 words ki ho
  const full_name =
    lines.find((l) => /^[A-Za-z][A-Za-z.'-]*(\s+[A-Za-z][A-Za-z.'-]*){1,3}$/.test(l) && l.length <= 40) || "";

  // Section-wise text buckets
  const buckets = {};
  let current = null;
  for (const line of lines) {
    const head = Object.entries(SECTION_HEADS).find(([, re]) => re.test(line.replace(/[:\s]+$/, "")));
    if (head) {
      current = head[0];
      buckets[current] = [];
      continue;
    }
    if (current) buckets[current].push(line);
  }

  const skills = (buckets.skills || [])
    .join(",")
    .split(/[,•|·;\n]/)
    .map((x) => x.replace(/^[-–*\s]+/, "").trim())
    .filter((x) => x && x.length <= 40)
    .slice(0, 30);

  return {
    personal_info: { full_name, email, phone, linkedin, website },
    professional_summary: (buckets.summary || []).join(" ").slice(0, 1500),
    skills: [...new Set(skills)],
  };
};
