// Builder forms ke chhote reusable pieces: section header, AI button, list item card.
import { useState } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { ChevronDown, ChevronUp, Sparkles, Trash2 } from "lucide-react";
import api, { errorMessage } from "../../configs/api";
import { Spinner } from "../ui/Loader";

export const SectionHeader = ({ title, subtitle, action }) => (
  <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
    <div>
      <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
      {subtitle && <p className="text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
    </div>
    {action}
  </div>
);

export const Tip = ({ children }) => (
  <p className="rounded-xl border border-sky-100 bg-sky-50 px-3.5 py-2.5 text-xs leading-relaxed text-sky-800 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-200">
    <b>Tip:</b> {children}
  </p>
);

/**
 * AI se text improve karne ka button.
 * AI configured na ho to disabled rehta hai aur saaf batata hai kyun.
 */
export const AiButton = ({ endpoint, getContent, onResult, disabled, label = "Improve with AI" }) => {
  const { aiEnabled } = useSelector((s) => s.config);
  const [loading, setLoading] = useState(false);

  const run = async () => {
    const userContent = getContent();
    if (!userContent?.trim()) return toast.error("Pehle thoda text likho, phir AI improve karega");
    setLoading(true);
    try {
      const { data } = await api.post(endpoint, { userContent });
      onResult(data.enhancedContent);
      toast.success("AI ne text improve kar diya ✨");
    } catch (error) {
      toast.error(errorMessage(error, "AI request fail ho gayi"));
    } finally {
      setLoading(false);
    }
  };

  if (!aiEnabled) {
    return (
      <span className="btn btn-sm btn-ai cursor-not-allowed opacity-60" title="AI not configured — server pe OPENAI_API_KEY set karo" aria-disabled="true">
        <Sparkles className="size-3.5" /> AI not configured
      </span>
    );
  }
  return (
    <button type="button" onClick={run} disabled={disabled || loading} className="btn btn-sm btn-ai">
      {loading ? <Spinner className="size-3.5" /> : <Sparkles className="size-3.5" />}
      {loading ? "Improving..." : label}
    </button>
  );
};

// Ek entry ka card — upar/neeche move, delete, collapse
export const ItemCard = ({ title, subtitle, index, count, onMove, onRemove, children }) => {
  const [open, setOpen] = useState(true);
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-950/40">
      <div className="flex items-center gap-1 px-3 py-2.5 sm:px-4">
        <button type="button" onClick={() => setOpen((v) => !v)} className="min-w-0 flex-1 text-left" aria-expanded={open}>
          <p className="truncate text-sm font-semibold">{title}</p>
          {subtitle && <p className="truncate text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
        </button>
        <button type="button" className="icon-btn" onClick={() => onMove(index, -1)} disabled={index === 0} aria-label="Move up">
          <ChevronUp className="size-4" />
        </button>
        <button type="button" className="icon-btn" onClick={() => onMove(index, 1)} disabled={index === count - 1} aria-label="Move down">
          <ChevronDown className="size-4" />
        </button>
        <button type="button" className="icon-btn hover:!bg-rose-50 hover:!text-rose-600 dark:hover:!bg-rose-500/10" onClick={() => onRemove(index)} aria-label="Remove entry">
          <Trash2 className="size-4" />
        </button>
      </div>
      {open && <div className="space-y-3 border-t border-slate-200 px-3 py-4 sm:px-4 dark:border-slate-800">{children}</div>}
    </div>
  );
};

export const Field = ({ label, id, children, className = "" }) => (
  <div className={className}>
    <label htmlFor={id} className="label">
      {label}
    </label>
    {children}
  </div>
);
