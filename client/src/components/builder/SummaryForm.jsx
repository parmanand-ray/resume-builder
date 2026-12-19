// Professional summary form + AI improve + word counter.
import { AiButton, SectionHeader, Tip } from "./FormKit";

const SummaryForm = ({ data, onChange, profession }) => {
  const words = (data || "").trim().split(/\s+/).filter(Boolean).length;
  const tone = words === 0 ? "text-slate-400" : words < 25 || words > 120 ? "text-amber-600" : "text-brand-600";

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Professional summary"
        subtitle="2–4 lines jo aapki strength aur goal bataye"
        action={<AiButton endpoint="/api/ai/enhance-pro-sum" getContent={() => (data?.trim() ? `Role: ${profession || "not specified"}\nSummary: ${data}` : "")} onResult={onChange} label="Improve summary" />}
      />
      <textarea
        id="summary"
        aria-label="Professional summary"
        value={data || ""}
        onChange={(e) => onChange(e.target.value)}
        rows={7}
        maxLength={2000}
        className="input"
        placeholder="Full stack developer with 3+ years of experience building scalable web apps with React and Node.js..."
      />
      <div className="flex justify-between text-xs">
        <span className={`font-medium ${tone}`}>{words} words · ideal 25–120</span>
        <span className="text-slate-400">{(data || "").length}/2000</span>
      </div>
      <Tip>Role + years of experience + top 2–3 skills + ek achievement. "I" ya "me" use mat karo.</Tip>
    </div>
  );
};

export default SummaryForm;
