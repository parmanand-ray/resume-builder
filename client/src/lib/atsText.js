// Public ATS Checker ka engine — kisi bhi uploaded resume ke PLAIN TEXT ko analyse karta hai.
// (Builder wala lib/ats.js structured resume data pe chalta hai; ye raw PDF text pe.)
// Sab kuch browser me hota hai — koi server/AI call nahi.
import { extractKeywords, hasKeyword } from "./ats";

// ---------- Section headings jo ATS pehchaante hain ----------
export const SECTION_RULES = [
  { id: "summary", name: "Summary", required: false, re: /^(professional |career |executive )?(summary|profile|about( me)?|objective|career objective|overview)$/ },
  { id: "experience", name: "Experience", required: true, re: /^((work|professional|relevant|employment) )?(experience|history|employment)( history)?$|^internships?$/ },
  { id: "education", name: "Education", required: true, re: /^(education|academics?|academic (background|qualifications?)|qualifications?)$/ },
  { id: "skills", name: "Skills", required: true, re: /^((technical|key|core|professional) )?(skills|competencies|expertise)( & tools| and tools)?$|^tech(nical)? stack$|^technologies$|^tools$/ },
  { id: "projects", name: "Projects", required: false, re: /^((key|personal|academic|selected) )?projects$/ },
  { id: "certifications", name: "Certifications", required: false, re: /^(certifications?|certificates?|licen[sc]es( (&|and) certifications)?|courses|training)$/ },
];

// Line ko heading ke liye saaf karo: "// SKILLS:" -> "skills"
const headingKey = (line) =>
  line
    .toLowerCase()
    .replace(/[^a-z& ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// Action verbs — base / past / -ing sab forms (jaise "Develop", "Developed", "Developing")
const VERB_STEMS =
  "accelerat|achiev|analy[sz]|architect|automat|boost|build|collaborat|configur|contribut|coordinat|creat|cut|debug|deliver|deploy|design|develop|document|driv|enabl|engineer|enhanc|establish|execut|expand|implement|improv|increas|integrat|introduc|launch|lead|maintain|manag|mentor|migrat|moderniz|optimi[sz]|organi[sz]|own|plan|reduc|refactor|research|resolv|restructur|revamp|scal|ship|simplif|spearhead|streamlin|support|test|train|transform|translat|upgrad|writ";
const ACTION_RE = new RegExp(`^(?:(?:${VERB_STEMS})(?:e|es|ed|d|s|ing|ied|y|ies)?|built|led|drove|wrote|grew|won|ran|taught|made|cut|set up|owned)\\b`, "i");

const BUZZWORDS = [
  "team player",
  "hard working",
  "hard-working",
  "hardworking",
  "go-getter",
  "self-starter",
  "self starter",
  "results-driven",
  "results driven",
  "detail-oriented",
  "detail oriented",
  "think outside the box",
  "synergy",
  "passionate",
  "rockstar",
  "ninja",
  "guru",
  "proven track record",
  "highly motivated",
  "responsible for",
  "duties included",
  "best of breed",
  "go-to person",
];

const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
const PHONE_RE = /\+?\d[\d\s().-]{8,}\d/g;
// Phone = kam se kam 10 digits, aur "2024 – 2025" jaisi date range nahi
const hasPhone = (text) => (text.match(PHONE_RE) || []).some((m) => m.replace(/\D/g, "").length >= 10 && !/^(19|20)\d{2}\D+(19|20)\d{2}$/.test(m.trim()));
const LINKEDIN_RE = /linkedin\.com\/[a-z0-9/_-]+/i;
const GITHUB_RE = /github\.com\/[a-z0-9_-]+/i;
const URL_RE = /\b(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+\.(?:com|in|io|dev|me|app|net|org|co|tech|site|vercel\.app|netlify\.app)(?:\/\S*)?/i;
// "Noida, India" / "Bengaluru, KA" / "Austin, TX 78701" jaisa pattern
const LOCATION_RE = /\b[A-Z][a-zA-Z]+(?:\s[A-Z][a-zA-Z]+)?,\s?[A-Z][a-zA-Z]+(?:\s[A-Z][a-zA-Z]+)?\b/;

const words = (s) => s.split(/\s+/).filter(Boolean);
const BULLET_CHARS = /^[\s•·▪◦●■►‣∙*–—-]+/;

// Wide letter-spacing wale PDFs me heading "S U M M A R Y" / "E D U C AT I O N" ban jaati hai — jod do
const unspace = (line) => {
  const t = line.split(" ");
  const short = t.filter((x) => x.length <= 2).length;
  return t.length >= 4 && short / t.length >= 0.75 ? t.join("") : line;
};

// Line ke shuru me ALL-CAPS heading ho aur usi line me content bhi ("EXPERIENCE Web Developer ...")
const leadingHeading = (line) => {
  const caps = [];
  for (const w of line.split(" ")) {
    if (/^[A-Z&]{2,}:?$/.test(w) && caps.length < 4) caps.push(w);
    else break;
  }
  // Sabse lamba prefix jo heading ho ("CERTIFICATIONS MERN Stack" -> "CERTIFICATIONS")
  for (let k = caps.length; k > 0; k--) {
    const head = caps.slice(0, k).join(" ");
    if (matchRule(head)) return { head, rest: line.split(" ").slice(k).join(" ") };
  }
  return null;
};
function matchRule(text) {
  const key = headingKey(text);
  return words(key).length <= 5 ? SECTION_RULES.find((r) => r.re.test(key)) : null;
}

/** PDF text ko lines + sections + bullets me todo */
export const parseResumeText = (text) => {
  const raw = String(text)
    .split(/\n+/)
    .map((l) => unspace(l.replace(/\s+/g, " ").trim()))
    .filter(Boolean);
  // "ABOUT Full Stack..." jaisi lines ko heading + content me todo
  const lines = [];
  for (const l of raw) {
    const lead = !matchRule(l) && leadingHeading(l);
    if (lead && lead.rest) lines.push(lead.head, lead.rest);
    else lines.push(l);
  }

  const found = {}; // sectionId -> heading text
  const sectionOf = []; // har line kis section me hai
  let current = "header";
  for (const line of lines) {
    const rule = matchRule(line);
    if (rule) {
      current = rule.id;
      if (!found[rule.id]) found[rule.id] = line.replace(BULLET_CHARS, "").replace(/^\/\/\s*/, "");
      sectionOf.push("heading");
    } else sectionOf.push(current);
  }

  // Bullets: experience/projects ki lines; wrap hui lines (lowercase se shuru) pichli line me jodo
  const bullets = [];
  lines.forEach((line, i) => {
    const sec = sectionOf[i];
    if (sec !== "experience" && sec !== "projects") return;
    const startsBullet = BULLET_CHARS.test(line) && /^[\s•·▪◦●■►‣∙*–—-]/.test(line);
    const clean = line.replace(BULLET_CHARS, "").trim();
    const prev = bullets[bullets.length - 1];
    if (!startsBullet && prev && prev.section === sec && prev.index === i - 1 && /^[a-z(&,]/.test(clean)) {
      prev.text += " " + clean;
      prev.index = i;
      return;
    }
    // Title / company / date wali lines bullet nahi hain: asli bullet me kam se kam
    // 3 lowercase words hote hain ("built a dashboard for ..."), headings me nahi
    const lowerWords = words(clean).filter((w) => /^[a-z]/.test(w)).length;
    if (!startsBullet && (words(clean).length < 6 || lowerWords < 3)) return;
    bullets.push({ text: clean, section: sec, index: i });
  });

  return { lines, found, bullets: bullets.map((b) => ({ text: b.text, section: b.section })) };
};

const pct = (n, d) => (d ? Math.round((n / d) * 100) : 0);

/**
 * Poora ATS report.
 * input: { text, numPages } (pdfParser.readPdf se), jobDescription optional
 */
export const analyzeText = ({ text = "", numPages = 1 }, jobDescription = "") => {
  const clean = String(text).trim();
  const wordCount = words(clean).length;

  // Scanned / image-only PDF — ATS kuch nahi padh sakta
  if (wordCount < 25) {
    return {
      readable: false,
      score: 0,
      wordCount,
      numPages,
      categories: [],
      suggestions: [
        { priority: "high", text: "We couldn't read any text in this PDF. It's probably a scanned image or a picture saved as PDF — most ATS software can't read it either. Export your resume as a text-based PDF from Word, Google Docs or the ProResume builder." },
      ],
    };
  }

  const { found, bullets } = parseResumeText(clean);
  // Contact zone: shuru ka hissa + email ke aas-paas (sidebar templates me contact neeche bhi ho sakta hai)
  const at = clean.search(EMAIL_RE);
  const head = clean.slice(0, 700) + (at > 700 ? " " + clean.slice(Math.max(0, at - 300), at + 400) : "");
  const suggestions = [];
  const add = (priority, text) => suggestions.push({ priority, text });

  // ---------- 1) Parseability ----------
  const pageOk = numPages === 1;
  const lengthOk = wordCount >= 200 && wordCount <= 850;
  const parseChecks = [
    { label: "Text can be extracted (not a scanned image)", ok: true },
    { label: numPages === 1 ? "Fits on one page" : `${numPages} pages long`, ok: pageOk, warn: numPages === 2 },
    { label: `${wordCount} words${lengthOk ? "" : wordCount < 200 ? " — too short" : " — quite long"}`, ok: lengthOk },
  ];
  const parseScore = 40 + (pageOk ? 35 : numPages === 2 ? 20 : 0) + (lengthOk ? 25 : wordCount >= 120 ? 12 : 0);
  if (numPages > 2) add("high", `Your resume is ${numPages} pages. Recruiters spend seconds on a resume — cut it to one page (two at most for 10+ years of experience).`);
  else if (numPages === 2) add("medium", "Your resume runs to 2 pages. Try to fit it on one page: trim older roles and keep only your strongest bullets.");
  if (wordCount < 200) add("high", `Only ${wordCount} words were found. Add more detail about your experience, projects and results (aim for 300–700 words).`);
  else if (wordCount > 850) add("medium", `${wordCount} words is a lot to scan. Tighten bullets and remove less relevant content (aim for 300–700 words).`);

  // ---------- 2) Contact info ----------
  const contact = {
    email: EMAIL_RE.test(clean),
    phone: hasPhone(head),
    links: LINKEDIN_RE.test(clean) || GITHUB_RE.test(clean) || URL_RE.test(head.replace(EMAIL_RE, "")),
    location: LOCATION_RE.test(head),
  };
  const contactChecks = [
    { label: "Email address", ok: contact.email },
    { label: "Phone number", ok: contact.phone },
    { label: "LinkedIn, GitHub or portfolio link", ok: contact.links },
    { label: "Location (city, country)", ok: contact.location },
  ];
  const contactScore = (contact.email ? 35 : 0) + (contact.phone ? 30 : 0) + (contact.links ? 20 : 0) + (contact.location ? 15 : 0);
  if (!contact.email) add("high", "No email address found. Add a professional email at the top of your resume.");
  if (!contact.phone) add("high", "No phone number found near the top. Add one so recruiters can call you.");
  if (!contact.links) add("medium", "Add a LinkedIn profile, GitHub or portfolio link — it builds credibility.");
  if (!contact.location) add("low", "Add your location (e.g. “Noida, India”). Many ATS filters search by city.");

  // ---------- 3) Sections ----------
  const sectionChecks = SECTION_RULES.map((r) => ({ label: found[r.id] ? `${r.name} — “${found[r.id]}”` : `${r.name}${r.required ? "" : " (optional)"}`, ok: !!found[r.id], optional: !r.required, id: r.id }));
  const hasWork = found.experience || found.projects;
  let sectionScore = 0;
  sectionScore += found.experience ? 30 : found.projects ? 20 : 0;
  sectionScore += found.education ? 25 : 0;
  sectionScore += found.skills ? 25 : 0;
  sectionScore += found.summary ? 10 : 0;
  sectionScore += found.projects || found.certifications ? 10 : 0;
  sectionScore = Math.min(100, sectionScore);
  if (!hasWork) add("high", "No Experience or Projects section was detected. Use a clear heading such as “Experience” or “Work Experience”.");
  if (!found.education) add("high", "No Education section was detected. Add one with a standard “Education” heading.");
  if (!found.skills) add("high", "No Skills section was detected. ATS software matches skills from a section titled “Skills”.");
  if (!found.summary) add("low", "Consider a 2–3 line “Summary” at the top that states your role and strongest skills.");

  // ---------- 4) Content quality ----------
  const actionLed = bullets.filter((b) => ACTION_RE.test(b.text)).length;
  const quantified = bullets.filter((b) => /\d/.test(b.text)).length;
  const longBullets = bullets.filter((b) => words(b.text).length > 35);
  const lower = clean.toLowerCase();
  const buzz = BUZZWORDS.filter((w) => lower.includes(w));
  const pronouns = (clean.match(/\b(I|me|my|mine|myself)\b/g) || []).length;
  const verbRatio = pct(actionLed, bullets.length);
  const contentChecks = [
    { label: bullets.length ? `${verbRatio}% of bullets start with an action verb` : "No bullet points found in Experience/Projects", ok: bullets.length > 0 && verbRatio >= 50 },
    { label: `${quantified} bullet${quantified === 1 ? "" : "s"} with numbers or %`, ok: quantified >= 3 || (bullets.length > 0 && quantified / bullets.length >= 0.3) },
    { label: buzz.length ? `Clichés: ${buzz.slice(0, 4).join(", ")}` : "No overused buzzwords", ok: buzz.length === 0 },
    { label: longBullets.length ? `${longBullets.length} very long bullet${longBullets.length === 1 ? "" : "s"} (35+ words)` : "Bullets are a readable length", ok: longBullets.length === 0 },
    { label: pronouns ? `First-person pronouns used ${pronouns}×` : "No first-person pronouns", ok: pronouns <= 1 },
  ];
  let contentScore = 0;
  if (bullets.length) {
    contentScore += Math.min(35, Math.round((verbRatio / 70) * 35));
    contentScore += Math.min(30, quantified * 8);
  }
  contentScore += buzz.length === 0 ? 15 : buzz.length <= 2 ? 7 : 0;
  contentScore += longBullets.length === 0 ? 10 : 4;
  contentScore += pronouns <= 1 ? 10 : pronouns <= 4 ? 4 : 0;
  contentScore = Math.min(100, contentScore);
  if (!bullets.length) add("high", "Describe each role and project with 2–5 bullet points that show what you did and the result.");
  else if (verbRatio < 50) {
    const weak = bullets.find((b) => !ACTION_RE.test(b.text));
    add("high", `Start bullets with strong action verbs (Built, Led, Improved…). E.g. rewrite “${weak.text.slice(0, 60)}${weak.text.length > 60 ? "…" : ""}”.`);
  }
  if (bullets.length && quantified < 3) add("high", "Quantify your impact — add numbers like users, % improvement, time saved or revenue (e.g. “cut load time by 40%”).");
  if (buzz.length) add("medium", `Replace clichés (${buzz.slice(0, 3).join(", ")}) with concrete achievements that prove those qualities.`);
  if (longBullets.length) add("medium", `Split or shorten ${longBullets.length} long bullet${longBullets.length === 1 ? "" : "s"} — keep each under ~25 words.`);
  if (pronouns > 1) add("low", "Drop first-person pronouns (I, me, my). Write “Built a…” instead of “I built a…”.");

  // ---------- 5) Job description keywords (optional) ----------
  const jd = jobDescription.trim();
  let keywords = null;
  if (words(jd).length >= 15) {
    const all = extractKeywords(jd);
    const matched = all.filter((k) => hasKeyword(clean, k));
    const missing = all.filter((k) => !matched.includes(k));
    keywords = { matched, missing, score: pct(matched.length, all.length) };
    if (keywords.score < 60 && missing.length) add("high", `Your resume matches ${keywords.score}% of the job's keywords. Add the missing ones you genuinely have, e.g. ${missing.slice(0, 5).join(", ")}.`);
  }

  const categories = [
    { id: "parse", name: "Parseability", weight: 20, score: parseScore, checks: parseChecks },
    { id: "contact", name: "Contact info", weight: 15, score: contactScore, checks: contactChecks },
    { id: "sections", name: "Sections", weight: 25, score: sectionScore, checks: sectionChecks },
    { id: "content", name: "Content quality", weight: 40, score: contentScore, checks: contentChecks },
  ];
  const base = Math.round(categories.reduce((s, c) => s + c.score * c.weight, 0) / 100);
  const score = keywords ? Math.round(base * 0.7 + keywords.score * 0.3) : base;

  const order = { high: 0, medium: 1, low: 2 };
  suggestions.sort((a, b) => order[a.priority] - order[b.priority]);
  if (!suggestions.length) add("low", "Great job — your resume covers the essentials. Tailor the keywords to each job you apply for.");

  return { readable: true, score, base, wordCount, numPages, categories, keywords, suggestions, bulletCount: bullets.length };
};
