// ATS Check tab — completeness score + job description se keyword match.
// Sab kuch browser me hi calculate hota hai (koi AI/server call nahi).
import { useMemo, useState } from "react";
import { CheckCircle2, CircleAlert, Plus, Target } from "lucide-react";
import { analyzeResume, scoreTone } from "../../lib/ats";
import { SectionHeader } from "./FormKit";

const ScoreRing = ({ score, size = 96 }) => {
  const { color, label } = scoreTone(score);
  return (
    <div className="flex items-center gap-4">
      <div className="relative shrink-0 rounded-full" style={{ width: size, height: size, background: `conic-gradient(${color} 0 ${score}%, rgba(148,163,184,0.25) ${score}% 100%)` }} role="img" aria-label={`ATS score ${score} out of 100`}>
        <span className="absolute inset-2 flex flex-col items-center justify-center rounded-full bg-white dark:bg-slate-900">
          <span className="text-2xl font-extrabold">{score}</span>
          <span className="text-[10px] font-medium text-slate-400">/ 100</span>
        </span>
      </div>
      <div>
        <p className="text-lg font-bold" style={{ color }}>
          {label}
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400">{score >= 80 ? "Great chances of getting shortlisted!" : "Follow the suggestions below."}</p>
      </div>
    </div>
  );
};

const AtsPanel = ({ resume, jobDescription, setJobDescription, onAddSkill }) => {
  const report = useMemo(() => analyzeResume(resume, jobDescription), [resume, jobDescription]);
  const [showAll, setShowAll] = useState(false);
  const failing = report.checks.filter((c) => !c.ok);
  const passing = report.checks.filter((c) => c.ok);
  const skillsLower = (resume.skills || []).map((s) => s.toLowerCase());

  return (
    <div className="space-y-6">
      <SectionHeader title="ATS check" subtitle="How ATS-friendly your resume is — updates live" />
      <div className="card p-5">
        <ScoreRing score={report.score} />
        <div className="mt-4 grid grid-cols-2 gap-3 text-center">
          <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
            <p className="text-xs text-slate-500 dark:text-slate-400">Completeness</p>
            <p className="text-lg font-bold">{report.completeness}%</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
            <p className="text-xs text-slate-500 dark:text-slate-400">Keyword match</p>
            <p className="text-lg font-bold">{report.keywordScore === null ? "—" : `${report.keywordScore}%`}</p>
          </div>
        </div>
      </div>

      {/* Job description input */}
      <div>
        <label htmlFor="jd" className="label">
          <Target className="size-3.5" /> Paste the job description
        </label>
        <textarea
          id="jd"
          rows={6}
          className="input"
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the full job posting here — we'll extract the key terms and match them against your resume."
        />
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Stays in your browser only — it is never saved.</p>
      </div>

      {report.keywordScore !== null && (
        <div className="space-y-4">
          <div>
            <p className="label">Missing keywords ({report.missing.length})</p>
            {report.missing.length === 0 ? (
              <p className="text-sm text-brand-700 dark:text-brand-300">All keywords matched 🎉</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {report.missing.map((k) => (
                  <span key={k} className="chip bg-rose-50 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/30">
                    {k}
                    {!skillsLower.includes(k) && (
                      <button type="button" onClick={() => onAddSkill(k)} className="-mr-1 ml-0.5 inline-flex size-7 items-center justify-center rounded-full hover:bg-rose-200/60 dark:hover:bg-rose-500/30" title="Add to skills" aria-label={`Add ${k} to skills`}>
                        <Plus className="size-3.5" />
                      </button>
                    )}
                  </span>
                ))}
              </div>
            )}
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">Tap + to add a keyword to your skills. Only add skills you really have — and use them in your summary and bullets too.</p>
          </div>
          <div>
            <p className="label">Matched keywords ({report.matched.length})</p>
            <div className="flex flex-wrap gap-1.5">
              {report.matched.map((k) => (
                <span key={k} className="chip bg-brand-50 text-brand-700 ring-1 ring-brand-200 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/30">
                  <CheckCircle2 className="size-3" /> {k}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Checklist */}
      <div>
        <p className="label">Checklist</p>
        <ul className="space-y-2">
          {failing.map((c) => (
            <li key={c.id} className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3 dark:border-amber-500/20 dark:bg-amber-500/5">
              <CircleAlert className="mt-0.5 size-4 shrink-0 text-amber-600" />
              <div>
                <p className="text-sm font-semibold">{c.label}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">{c.tip}</p>
              </div>
            </li>
          ))}
          {(showAll ? passing : passing.slice(0, 3)).map((c) => (
            <li key={c.id} className="flex items-center gap-3 rounded-xl p-3 text-sm text-slate-600 dark:text-slate-300">
              <CheckCircle2 className="size-4 shrink-0 text-brand-600" /> {c.label}
            </li>
          ))}
        </ul>
        {passing.length > 3 && (
          <button type="button" className="btn btn-sm btn-ghost mt-1" onClick={() => setShowAll((v) => !v)}>
            {showAll ? "Show less" : `Show ${passing.length - 3} more passed checks`}
          </button>
        )}
      </div>
    </div>
  );
};

export default AtsPanel;
