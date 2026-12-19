// Work experience form — multiple jobs, reorder, "currently working" aur AI bullets.
import { Briefcase, Plus } from "lucide-react";
import EmptyState from "../ui/EmptyState";
import { listOps } from "../../lib/listOps";
import { AiButton, Field, ItemCard, SectionHeader, Tip } from "./FormKit";
import { dateRange } from "../../lib/resumeUtils";

const NEW_EXPERIENCE = { company: "", position: "", start_date: "", end_date: "", description: "", is_current: false };

const ExperienceForm = ({ data = [], onChange }) => {
  const ops = listOps(data, onChange);
  const addBtn = (
    <button type="button" onClick={() => ops.add({ ...NEW_EXPERIENCE })} className="btn btn-sm btn-secondary">
      <Plus className="size-3.5" /> Add experience
    </button>
  );

  return (
    <div className="space-y-4">
      <SectionHeader title="Work experience" subtitle="Latest job sabse upar rakho" action={data.length > 0 && addBtn} />
      {data.length === 0 ? (
        <EmptyState icon={Briefcase} title="No experience added yet" text="Internship ya freelance work bhi count hota hai." action={addBtn} />
      ) : (
        data.map((exp, i) => (
          <ItemCard
            key={i}
            index={i}
            count={data.length}
            onMove={ops.move}
            onRemove={ops.remove}
            title={exp.position || `Experience #${i + 1}`}
            subtitle={[exp.company, dateRange(exp.start_date, exp.end_date, exp.is_current)].filter(Boolean).join(" · ")}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Job title" id={`exp-pos-${i}`}>
                <input id={`exp-pos-${i}`} className="input" value={exp.position || ""} onChange={(e) => ops.update(i, "position", e.target.value)} placeholder="Software Engineer" />
              </Field>
              <Field label="Company" id={`exp-co-${i}`}>
                <input id={`exp-co-${i}`} className="input" value={exp.company || ""} onChange={(e) => ops.update(i, "company", e.target.value)} placeholder="Acme Corp" />
              </Field>
              <Field label="Start date" id={`exp-sd-${i}`}>
                <input id={`exp-sd-${i}`} type="month" className="input" value={exp.start_date || ""} onChange={(e) => ops.update(i, "start_date", e.target.value)} />
              </Field>
              <Field label="End date" id={`exp-ed-${i}`}>
                <input id={`exp-ed-${i}`} type="month" className="input" value={exp.is_current ? "" : exp.end_date || ""} disabled={exp.is_current} onChange={(e) => ops.update(i, "end_date", e.target.value)} />
              </Field>
            </div>
            <label className="flex w-fit items-center gap-2 text-sm">
              <input type="checkbox" className="size-4 accent-brand-600" checked={!!exp.is_current} onChange={(e) => ops.update(i, "is_current", e.target.checked)} />
              I currently work here
            </label>
            <div>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label htmlFor={`exp-desc-${i}`} className="label mb-0">
                  Achievements (one per line)
                </label>
                <AiButton
                  endpoint="/api/ai/enhance-job-desc"
                  getContent={() => (exp.description?.trim() ? `Position: ${exp.position}\nCompany: ${exp.company}\nDescription:\n${exp.description}` : "")}
                  onResult={(text) => ops.update(i, "description", text)}
                  label="Improve bullets"
                />
              </div>
              <textarea
                id={`exp-desc-${i}`}
                rows={5}
                className="input"
                maxLength={3000}
                value={exp.description || ""}
                onChange={(e) => ops.update(i, "description", e.target.value)}
                placeholder={"Built a dashboard used by 10k+ users\nReduced API response time by 40%"}
              />
            </div>
          </ItemCard>
        ))
      )}
      {data.length > 0 && <Tip>Har line ek bullet banti hai. Action verb se shuru karo aur numbers daalo (%, users, ₹).</Tip>}
    </div>
  );
};

export default ExperienceForm;
