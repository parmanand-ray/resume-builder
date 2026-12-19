// OpenAI SDK client — kisi bhi OpenAI-compatible API ke saath chalta hai.
// Key na ho to client banaya hi nahi jaata (null), controllers friendly error dete hain.
import OpenAI from "openai";
import env from "./env.js";

const ai = env.aiEnabled
  ? new OpenAI({ apiKey: env.ai.apiKey, baseURL: env.ai.baseURL, timeout: 30000, maxRetries: 1 })
  : null;

export default ai;
