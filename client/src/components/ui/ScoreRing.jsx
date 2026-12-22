// Score ring (0–100) — builder ke ATS tab aur public ATS Checker dono me use hota hai.
import { scoreTone } from "../../lib/ats";

const ScoreRing = ({ score, size = 96, caption }) => {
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
        <p className="text-sm text-slate-500 dark:text-slate-400">{caption || (score >= 80 ? "Great chances of getting shortlisted!" : "Follow the suggestions below.")}</p>
      </div>
    </div>
  );
};

export default ScoreRing;
