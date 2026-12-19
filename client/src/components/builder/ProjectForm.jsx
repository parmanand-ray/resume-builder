// Projects form — naam, type, link aur description (AI improve ke saath).
import { FolderGit2, Plus } from "lucide-react";
import EmptyState from "../ui/EmptyState";
import { listOps } from "../../lib/listOps";
import { AiButton, Field, ItemCard, SectionHeader } from "./FormKit";

const NEW_PROJECT = { name: "", type: "", link: "", description: "" };

const ProjectForm = ({ data = [], onChange }) => {
  const ops = listOps(data, onChange);
  const addBtn = (
    <button type="button" onClick={() => ops.add({ ...NEW_PROJECT })} className="btn btn-sm btn-secondary">
      <Plus className="size-3.5" /> Add project
    </button>
  );

  return (
    <div className="space-y-4">
      <SectionHeader title="Projects" subtitle="Freshers ke liye sabse important section" action={data.length > 0 && addBtn} />
      {data.length === 0 ? (
        <EmptyState icon={FolderGit2} title="No projects added yet" text="College, personal ya open-source projects add karo." action={addBtn} />
      ) : (
        data.map((p, i) => (
          <ItemCard key={i} index={i} count={data.length} onMove={ops.move} onRemove={ops.remove} title={p.name || `Project #${i + 1}`} subtitle={p.type}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Project name" id={`pr-name-${i}`}>
                <input id={`pr-name-${i}`} className="input" value={p.name || ""} onChange={(e) => ops.update(i, "name", e.target.value)} placeholder="ShopSphere" />
              </Field>
              <Field label="Type / stack" id={`pr-type-${i}`}>
                <input id={`pr-type-${i}`} className="input" value={p.type || ""} onChange={(e) => ops.update(i, "type", e.target.value)} placeholder="MERN · E-commerce" />
              </Field>
              <Field label="Link (optional)" id={`pr-link-${i}`} className="sm:col-span-2">
                <input id={`pr-link-${i}`} className="input" value={p.link || ""} onChange={(e) => ops.update(i, "link", e.target.value)} placeholder="github.com/you/project" />
              </Field>
            </div>
            <div>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label htmlFor={`pr-desc-${i}`} className="label mb-0">
                  Description
                </label>
                <AiButton
                  endpoint="/api/ai/enhance-job-desc"
                  getContent={() => (p.description?.trim() ? `Project: ${p.name} (${p.type})\nDescription:\n${p.description}` : "")}
                  onResult={(text) => ops.update(i, "description", text)}
                  label="Improve"
                />
              </div>
              <textarea id={`pr-desc-${i}`} rows={4} className="input" maxLength={2000} value={p.description || ""} onChange={(e) => ops.update(i, "description", e.target.value)} placeholder="What it does, your role, tech used and impact." />
            </div>
          </ItemCard>
        ))
      )}
    </div>
  );
};

export default ProjectForm;
