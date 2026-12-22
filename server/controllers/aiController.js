// AI controllers — resume summary/description improve karna aur PDF resume import karna.
// AI key configured na ho to friendly 503 milta hai (crash nahi).
import ai from "../configs/ai.js";
import env from "../configs/env.js";
import Resume from "../models/Resume.js";
import { sanitizeResumeData } from "../utils/resumeSanitizer.js";
import { parseResumeText } from "../utils/heuristicParser.js";

const notConfigured = (res) =>
  res.status(503).json({
    message: "AI features are not configured on this server.",
    code: "AI_NOT_CONFIGURED",
  });

// AI provider ke errors ko user-friendly message me badlo
const aiError = (res, error, next) => {
  if (error?.status === 429) return res.status(429).json({ message: "The AI provider is busy — please try again shortly." });
  if (error?.status === 401 || error?.status === 403) {
    console.error("[ai] API key invalid/unauthorized:", error.message);
    return res.status(502).json({ message: "The AI provider rejected the request." });
  }
  if (error?.status >= 500 || error?.name === "APIConnectionError" || error?.name === "APIConnectionTimeoutError") {
    return res.status(503).json({ message: "The AI service is unavailable right now. Please try again shortly." });
  }
  next(error);
};

const readContent = (req) => String(req.body?.userContent || "").trim().slice(0, 4000);

// Model ka output saaf karo (quotes / markdown hatao)
const tidy = (text = "") => text.trim().replace(/^["'`]+|["'`]+$/g, "").replace(/\*\*/g, "").trim();

const complete = async (system, user) => {
  const response = await ai.chat.completions.create({
    model: env.ai.model,
    temperature: 0.6,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
  });
  return tidy(response.choices?.[0]?.message?.content || "");
};

// POST /api/ai/enhance-pro-sum
export const enhanceProfessionalSummary = async (req, res, next) => {
  if (!ai) return notConfigured(res);
  const userContent = readContent(req);
  if (!userContent) return res.status(400).json({ message: "Write a summary first, then AI can improve it" });
  try {
    const enhancedContent = await complete(
      "You are an expert resume writer. Rewrite the professional summary in 2-3 concise sentences (max 70 words), highlighting key skills, experience and career goals. Make it ATS-friendly, first-person implied (no 'I'). Return only the summary text, no options or commentary.",
      userContent,
    );
    res.json({ enhancedContent });
  } catch (error) {
    aiError(res, error, next);
  }
};

// POST /api/ai/enhance-job-desc — experience ya project description ko bullets me improve karo
export const enhanceJobDescription = async (req, res, next) => {
  if (!ai) return notConfigured(res);
  const userContent = readContent(req);
  if (!userContent) return res.status(400).json({ message: "Write a description first, then AI can improve it" });
  try {
    const enhancedContent = await complete(
      "You are an expert resume writer. Rewrite the given description as 2-4 strong resume bullet points, one per line, without bullet symbols. Start each with an action verb, include measurable impact where plausible (do not invent specific fake numbers if none are given — use qualitative impact instead), keep each under 25 words, ATS-friendly. Return only the lines.",
      userContent,
    );
    res.json({ enhancedContent });
  } catch (error) {
    aiError(res, error, next);
  }
};

// POST /api/ai/upload-resume — PDF ka text aata hai, usse naya resume banta hai.
// AI ho to AI se structured data, warna heuristic parser se basic data.
export const uploadResume = async (req, res, next) => {
  try {
    const resumeText = String(req.body?.resumeText || "").slice(0, 20000);
    const title = String(req.body?.title || "").trim().slice(0, 100) || "Imported Resume";
    if (resumeText.trim().length < 30) {
      return res.status(400).json({ message: "No text could be read from this PDF — it may be a scanned image." });
    }

    let parsed;
    let method = "ai";
    if (ai) {
      try {
        const response = await ai.chat.completions.create({
          model: env.ai.model,
          messages: [
            { role: "system", content: "You extract structured data from resumes. Reply with JSON only." },
            {
              role: "user",
              content: `Extract data from this resume text and return a JSON object with exactly these keys:
{"professional_summary": string, "skills": string[], "personal_info": {"full_name": string, "profession": string, "email": string, "phone": string, "linkedin": string, "location": string, "website": string}, "experience": [{"company": string, "position": string, "start_date": "YYYY-MM", "end_date": "YYYY-MM", "description": string, "is_current": boolean}], "projects": [{"name": string, "type": string, "description": string, "link": string}], "education": [{"institution": string, "degree": string, "field": string, "graduation_date": "YYYY-MM", "gpa": string}], "certifications": [{"name": string, "issuer": string, "date": "YYYY-MM or YYYY", "link": string}]}
Use "" for unknown values. Resume text:
${resumeText}`,
            },
          ],
          response_format: { type: "json_object" },
        });
        parsed = JSON.parse(response.choices?.[0]?.message?.content || "{}");
      } catch (error) {
        // AI fail ho to bhi user ka import na ruke — heuristic pe fallback
        console.warn("[ai] upload-resume AI parse fail, heuristic use kar rahe hain:", error.message);
        parsed = parseResumeText(resumeText);
        method = "basic";
      }
    } else {
      parsed = parseResumeText(resumeText);
      method = "basic";
    }

    // AI output pe bharosa nahi — whitelist se guzaro
    const data = sanitizeResumeData(parsed);
    const newResume = await Resume.create({ ...data, userId: req.userId, title, public: false });
    res.status(201).json({
      resumeId: newResume._id,
      method,
      message:
        method === "ai"
          ? "Resume imported!"
          : "Basic import done (AI is not configured) — please review and complete the remaining details.",
    });
  } catch (error) {
    next(error);
  }
};
