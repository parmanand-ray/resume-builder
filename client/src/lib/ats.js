// ATS checker — bina AI ke, heuristic based.
// 1) Resume completeness checks  2) Job description ke keywords resume me hain ya nahi.
import { resumeToText, toBullets } from "./resumeUtils";

const STOPWORDS = new Set(
  `a about above across after again against all also am an and any are aren't as at be because been before being below between both but by can cannot could did do does doing don't down during each either else etc every few for from further get gets getting give given go going good great had has have having he her here hers him his how however i if in into is it its itself just know least less like likely make makes making may me might more most much must my need needs new no nor not now of off often on once one only or other our ours out over own per please plus rather really same see seek seeking several shall she should since so some such than that the their them then there these they this those through thus to too under until up upon us use used using very via want was we well were what when where whether which while who whom whose why will with within without would you your yours yourself
  ability able about abilities across additional advantage apply applicant applicants based benefits best bonus candidate candidates closely company competitive culture day days degree desired develop developing environment equal etc excellent experience experienced familiarity familiar field full help highly hire hiring ideal include includes including job join key level location looking minimum month months must nice offer opportunity opportunities paid part plus position preferred program provide qualifications qualified related required requirement requirements responsibilities responsible role roles salary skill skills strong team teams time understanding work working world year years based within remote hybrid onsite office year's we're you'll you're`.split(/\s+/),
);

// Tokenize: tech words jaise "node.js", "c++", "ci/cd", "c#" ko sahi rakhna
const tokenize = (text) =>
  String(text)
    .toLowerCase()
    .replace(/[“”"'’()[\]{}<>:;!?,|]/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^[^a-z0-9+#]+|[^a-z0-9+#]+$/g, ""))
    .filter((t) => t.length > 1 && !STOPWORDS.has(t) && !/^\d+$/.test(t));

const norm = (s) => s.toLowerCase().replace(/[\s.\-_/]/g, "");

/** Job description se top keywords (single words + repeated 2-word phrases) */
export const extractKeywords = (jd, limit = 24) => {
  const tokens = tokenize(jd);
  const counts = new Map();
  tokens.forEach((t, i) => {
    counts.set(t, (counts.get(t) || 0) + 1);
    // Bigram sirf tab jab dono words original text me saath aaye
    const next = tokens[i + 1];
    if (next) {
      const phrase = `${t} ${next}`;
      if (jd.toLowerCase().includes(phrase)) counts.set(phrase, (counts.get(phrase) || 0) + 0.75);
    }
  });
  return [...counts.entries()]
    // Phrase tabhi rakho jab 2+ baar aaya ho
    .filter(([k, c]) => !k.includes(" ") || c >= 1.5)
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, limit)
    .map(([k]) => k);
};

/** Keyword resume me hai? ("nodejs" vs "Node.js" dono match) */
export const hasKeyword = (resumeText, keyword) => {
  const lower = resumeText.toLowerCase();
  const esc = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (new RegExp(`(^|[^a-z0-9])${esc}($|[^a-z0-9])`, "i").test(lower)) return true;
  return norm(lower).includes(norm(keyword)) && norm(keyword).length >= 4;
};

const ACTION_VERBS =
  /^(led|built|designed|developed|created|implemented|improved|increased|reduced|managed|launched|delivered|architected|optimized|automated|drove|owned|mentored|migrated|scaled|shipped|spearheaded|streamlined|collaborated|analyzed|established|achieved|engineered|introduced|resolved)\b/i;

/** Resume completeness checks — har check ka weight */
export const runChecks = (r) => {
  const pi = r.personal_info || {};
  const summaryWords = (r.professional_summary || "").trim().split(/\s+/).filter(Boolean).length;
  const bullets = (r.experience || []).flatMap((e) => toBullets(e.description));
  const quantified = bullets.filter((b) => /\d/.test(b)).length;
  const actionLed = bullets.filter((b) => ACTION_VERBS.test(b)).length;

  return [
    { id: "contact", label: "Name, email & phone added", ok: !!(pi.full_name && pi.email && pi.phone), weight: 15, tip: "Recruiters ko contact karne ke liye ye teeno zaroori hain." },
    { id: "title", label: "Professional title (profession)", ok: !!pi.profession, weight: 5, tip: "ATS title se role match karta hai, e.g. 'Frontend Developer'." },
    { id: "links", label: "LinkedIn or portfolio link", ok: !!(pi.linkedin || pi.website), weight: 5, tip: "LinkedIn/GitHub/portfolio link credibility badhata hai." },
    { id: "summary", label: "Summary of 25–120 words", ok: summaryWords >= 25 && summaryWords <= 120, weight: 15, tip: `Abhi ${summaryWords} words. 2–4 lines ka focused summary likho.` },
    { id: "experience", label: "Work experience with descriptions", ok: (r.experience || []).some((e) => e.position && e.description), weight: 20, tip: "Kam se kam ek role, uski 2–4 achievements ke saath." },
    { id: "numbers", label: "Quantified achievements (numbers, %)", ok: quantified >= 2, weight: 10, tip: "Jaise 'load time 40% kam kiya' — numbers impact dikhate hain." },
    { id: "verbs", label: "Bullets start with action verbs", ok: bullets.length > 0 && actionLed / bullets.length >= 0.5, weight: 10, tip: "Led, Built, Improved jaise verbs se bullet shuru karo." },
    { id: "education", label: "Education added", ok: (r.education || []).some((e) => e.institution || e.degree), weight: 10, tip: "Degree aur institution likho." },
    { id: "skills", label: "At least 6 skills", ok: (r.skills || []).length >= 6, weight: 10, tip: `Abhi ${(r.skills || []).length} skills. Job ke relevant 8–12 skills rakho.` },
  ];
};

/** Final ATS report */
export const analyzeResume = (resume, jobDescription = "") => {
  const checks = runChecks(resume);
  const total = checks.reduce((s, c) => s + c.weight, 0);
  const completeness = Math.round((checks.filter((c) => c.ok).reduce((s, c) => s + c.weight, 0) / total) * 100);

  const jd = jobDescription.trim();
  if (jd.split(/\s+/).length < 15) {
    return { score: completeness, completeness, keywordScore: null, matched: [], missing: [], checks };
  }
  const text = resumeToText(resume);
  const keywords = extractKeywords(jd);
  const matched = keywords.filter((k) => hasKeyword(text, k));
  const missing = keywords.filter((k) => !matched.includes(k));
  const keywordScore = keywords.length ? Math.round((matched.length / keywords.length) * 100) : 0;
  const score = Math.round(keywordScore * 0.6 + completeness * 0.4);
  return { score, completeness, keywordScore, matched, missing, checks };
};

export const scoreTone = (score) =>
  score >= 80 ? { label: "Excellent", color: "#059669" } : score >= 60 ? { label: "Good", color: "#2563EB" } : score >= 40 ? { label: "Needs work", color: "#D97706" } : { label: "Weak", color: "#E11D48" };
