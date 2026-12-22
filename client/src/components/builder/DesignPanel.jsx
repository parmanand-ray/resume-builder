// Design tab — template gallery (asli mini previews), accent color aur section order.
import { memo, useMemo } from "react";
import { ArrowDown, ArrowUp, Check, Columns2, GripVertical, Rows3 } from "lucide-react";
import { ScaledResume } from "../resume/ResumePreview";
import { ACCENT_COLORS, DEFAULT_SECTION_ORDER, SECTIONS, TEMPLATES } from "../../lib/constants";
import { SAMPLE_RESUME } from "../../lib/sampleResume";
import { SectionHeader } from "./FormKit";

// Thumbnail sirf template/color badalne pe dobara render ho (har keystroke pe nahi)
const Thumb = memo(({ template, accent }) => {
  const data = useMemo(() => ({ ...SAMPLE_RESUME, template, accent_color: accent }), [template, accent]);
  return <ScaledResume data={data} />;
});

const DesignPanel = ({ resume, onChange }) => {
  const order = resume.section_order?.length ? resume.section_order : DEFAULT_SECTION_ORDER;
  const isPreset = ACCENT_COLORS.some((c) => c.value.toLowerCase() === resume.accent_color?.toLowerCase());

  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    onChange({ section_order: next });
  };

  return (
    <div className="space-y-8">
      {/* Templates */}
      <div>
        <SectionHeader title="Template" subtitle="Your content stays the same — only the design changes. Every template fits on one A4 page." />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {TEMPLATES.map((t) => {
            const active = resume.template === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChange({ template: t.id })}
                aria-pressed={active}
                className={`group rounded-2xl border-2 p-2 text-left transition-all ${active ? "border-brand-500 bg-brand-50/60 dark:bg-brand-500/10" : "border-transparent hover:border-slate-200 dark:hover:border-slate-700"}`}
              >
                <div className="pointer-events-none relative aspect-[210/260] overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-slate-200 dark:ring-slate-700" aria-hidden="true">
                  <Thumb template={t.id} accent={resume.accent_color} />
                  {active && (
                    <span className="absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full bg-brand-600 text-white shadow">
                      <Check className="size-3.5" />
                    </span>
                  )}
                </div>
                <p className="mt-2 px-1 text-sm font-semibold">{t.name}</p>
                <p className="flex items-center gap-1 px-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {t.layout === "Two-column" ? <Columns2 className="size-3 shrink-0" aria-hidden="true" /> : <Rows3 className="size-3 shrink-0" aria-hidden="true" />}
                  <span className="truncate">{t.tag}</span>
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Accent color */}
      <div>
        <SectionHeader title="Accent color" subtitle="Used for headings, links and highlights" />
        <div className="flex flex-wrap gap-2.5">
          {ACCENT_COLORS.map((c) => {
            const active = resume.accent_color?.toLowerCase() === c.value.toLowerCase();
            return (
              <button
                key={c.value}
                type="button"
                onClick={() => onChange({ accent_color: c.value })}
                className={`flex size-10 items-center justify-center rounded-full ring-offset-2 transition-transform hover:scale-110 dark:ring-offset-slate-900 ${active ? "ring-2 ring-slate-900 dark:ring-white" : ""}`}
                style={{ background: c.value }}
                aria-label={`${c.name} accent`}
                aria-pressed={active}
                title={c.name}
              >
                {active && <Check className="size-4 text-white" />}
              </button>
            );
          })}
          {/* Custom color picker */}
          <label
            className={`relative flex size-10 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-[conic-gradient(red,yellow,lime,cyan,blue,magenta,red)] ring-offset-2 dark:ring-offset-slate-900 ${!isPreset ? "ring-2 ring-slate-900 dark:ring-white" : ""}`}
            title="Custom color"
          >
            <span className="sr-only">Custom accent color</span>
            <input type="color" value={resume.accent_color || "#0F766E"} onChange={(e) => onChange({ accent_color: e.target.value.toUpperCase() })} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
          </label>
        </div>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Current: <code className="font-mono">{resume.accent_color}</code>
        </p>
      </div>

      {/* Section order */}
      <div>
        <SectionHeader title="Section order" subtitle="Fresher? Move Education or Projects to the top" />
        <ol className="space-y-2">
          {order.map((key, i) => (
            <li key={key} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white py-1 pr-1 pl-3 dark:border-slate-800 dark:bg-slate-950">
              <GripVertical className="size-4 text-slate-300 dark:text-slate-600" />
              <span className="w-5 text-xs font-bold text-slate-400">{i + 1}</span>
              <span className="flex-1 text-sm font-medium">{SECTIONS[key]}</span>
              <button type="button" className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${SECTIONS[key]} up`}>
                <ArrowUp className="size-4" />
              </button>
              <button type="button" className="icon-btn" onClick={() => move(i, 1)} disabled={i === order.length - 1} aria-label={`Move ${SECTIONS[key]} down`}>
                <ArrowDown className="size-4" />
              </button>
            </li>
          ))}
        </ol>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">In the Photo and Executive templates, Skills and Education stay in the sidebar. In Sidebar, Skills, Education and Certifications go in the side column.</p>
      </div>
    </div>
  );
};

export default DesignPanel;
