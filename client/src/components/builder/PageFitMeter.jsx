// One-page meter — live preview ke upar. Batata hai resume ek A4 page ka kitna hissa bhar raha hai,
// auto-fit ne spacing/font kitna tight kiya, aur bahut lamba ho to kaunse sections chhote karein.
import { AlertTriangle, CheckCircle2, Minimize2 } from "lucide-react";
import { SECTIONS } from "../../lib/constants";
import { sectionWeights } from "../../lib/pageFit";

const PageFitMeter = ({ fit, resume }) => {
  if (!fit) return null;
  const pct = Math.round(fit.fill * 100);
  const state = fit.overflow ? "overflow" : fit.level > 0 ? "fitted" : "ok";
  const longest = fit.overflow
    ? sectionWeights(resume)
        .slice(0, 2)
        .map(([k]) => SECTIONS[k])
    : [];

  const tone = {
    ok: { bar: "bg-brand-500", text: "text-brand-700 dark:text-brand-400", icon: CheckCircle2, label: "Fits on one page" },
    fitted: { bar: "bg-amber-500", text: "text-amber-700 dark:text-amber-400", icon: Minimize2, label: "Auto-fitted to one page (tighter spacing)" },
    overflow: { bar: "bg-rose-500", text: "text-rose-700 dark:text-rose-400", icon: AlertTriangle, label: "Too long for one page" },
  }[state];
  const Icon = tone.icon;

  return (
    <div className="mb-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950" data-testid="page-fit" data-state={state}>
      <div className="flex items-center justify-between gap-3 text-xs">
        <p className={`flex min-w-0 items-center gap-1.5 font-semibold ${tone.text}`}>
          <Icon className="size-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{tone.label}</span>
        </p>
        <p className="shrink-0 font-semibold text-slate-600 tabular-nums dark:text-slate-300">Page fill {pct}%</p>
      </div>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
        role="meter"
        aria-label="One-page fill"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(pct, 100)}
        aria-valuetext={`${pct}% of one page`}
      >
        <div className={`h-full rounded-full transition-all ${tone.bar}`} style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
      {state === "overflow" && (
        <p className="mt-2 text-xs leading-relaxed text-rose-700 dark:text-rose-300" role="alert">
          Your resume is longer than one page, so it has been scaled down to fit ({Math.round(fit.scale * 100)}% size). For a readable PDF, remove or shorten content
          {longest.length > 0 && (
            <>
              {" "}
              — start with <b>{longest.join(" and ")}</b>
            </>
          )}
          .
        </p>
      )}
    </div>
  );
};

export default PageFitMeter;
