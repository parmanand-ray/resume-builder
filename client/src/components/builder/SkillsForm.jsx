// Skills form — Enter ya comma se add, chip pe X se remove, suggestions.
import { useState } from "react";
import { Plus, Sparkles, X } from "lucide-react";
import EmptyState from "../ui/EmptyState";
import { SectionHeader, Tip } from "./FormKit";

const SUGGESTIONS = ["Communication", "Problem Solving", "Teamwork", "Git", "SQL", "JavaScript", "Python", "Agile", "Leadership", "REST APIs"];

const SkillsForm = ({ data = [], onChange }) => {
  const [newSkill, setNewSkill] = useState("");
  const lower = data.map((s) => s.toLowerCase());

  // "React, Node, SQL" ek saath paste karo to teeno add ho jaate hain
  const addSkills = (raw) => {
    const items = raw
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s && s.length <= 60);
    const fresh = [];
    items.forEach((s) => {
      if (![...lower, ...fresh.map((f) => f.toLowerCase())].includes(s.toLowerCase())) fresh.push(s);
    });
    if (fresh.length) onChange([...data, ...fresh].slice(0, 60));
    setNewSkill("");
  };

  // Bug fix: pehle e.key === "enter" (lowercase) tha, isliye Enter kaam nahi karta tha
  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addSkills(newSkill);
    } else if (e.key === "Backspace" && !newSkill && data.length) {
      onChange(data.slice(0, -1));
    }
  };

  return (
    <div className="space-y-4">
      <SectionHeader title="Skills" subtitle="Technical and soft skills that match the job" />
      <div className="flex gap-2">
        <input
          type="text"
          aria-label="Add a skill"
          placeholder="Type a skill and press Enter"
          className="input"
          onChange={(e) => setNewSkill(e.target.value)}
          value={newSkill}
          onKeyDown={handleKeyDown}
          maxLength={200}
        />
        <button type="button" onClick={() => addSkills(newSkill)} disabled={!newSkill.trim()} className="btn btn-primary shrink-0">
          <Plus className="size-4" /> Add
        </button>
      </div>

      {data.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {data.map((skill, index) => (
            <span key={skill + index} className="chip bg-brand-50 py-1.5 pr-1.5 pl-3 text-sm text-brand-800 ring-1 ring-brand-200 dark:bg-brand-500/10 dark:text-brand-200 dark:ring-brand-500/30">
              {skill}
              <button type="button" onClick={() => onChange(data.filter((_, i) => i !== index))} className="rounded-full p-0.5 hover:bg-brand-200/60 dark:hover:bg-brand-500/30" aria-label={`Remove ${skill}`}>
                <X className="size-3.5" />
              </button>
            </span>
          ))}
        </div>
      ) : (
        <EmptyState icon={Sparkles} title="No skills yet" text="Type a skill above or pick from the suggestions below." />
      )}

      <div>
        <p className="label">Quick add</p>
        <div className="flex flex-wrap gap-1.5">
          {SUGGESTIONS.filter((s) => !lower.includes(s.toLowerCase())).map((s) => (
            <button key={s} type="button" onClick={() => addSkills(s)} className="chip border border-dashed border-slate-300 text-slate-600 hover:border-brand-500 hover:text-brand-700 dark:border-slate-700 dark:text-slate-300 dark:hover:text-brand-300">
              <Plus className="size-3" /> {s}
            </button>
          ))}
        </div>
      </div>
      <Tip>Keep 8–12 relevant skills. In the ATS Check tab you can add missing job-description keywords here in one click.</Tip>
    </div>
  );
};

export default SkillsForm;
