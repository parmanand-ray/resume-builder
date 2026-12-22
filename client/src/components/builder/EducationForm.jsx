// Education form — degree, field, institution, graduation date, GPA.
import { GraduationCap, Plus } from "lucide-react";
import EmptyState from "../ui/EmptyState";
import { listOps } from "../../lib/listOps";
import { Field, ItemCard, SectionHeader } from "./FormKit";

// Bug fix: pehle "gradutation_date" typo tha, isliye date save nahi hoti thi
const NEW_EDUCATION = { institution: "", degree: "", field: "", graduation_date: "", gpa: "" };

const EducationForm = ({ data = [], onChange }) => {
  const ops = listOps(data, onChange);
  const addBtn = (
    <button type="button" onClick={() => ops.add({ ...NEW_EDUCATION })} className="btn btn-sm btn-secondary">
      <Plus className="size-3.5" /> Add education
    </button>
  );

  return (
    <div className="space-y-4">
      <SectionHeader title="Education" subtitle="Put your highest degree first" action={data.length > 0 && addBtn} />
      {data.length === 0 ? (
        <EmptyState icon={GraduationCap} title="No education added yet" text="Add your college, school or certification courses." action={addBtn} />
      ) : (
        data.map((edu, i) => (
          <ItemCard key={i} index={i} count={data.length} onMove={ops.move} onRemove={ops.remove} title={edu.degree || `Education #${i + 1}`} subtitle={edu.institution}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Institution" id={`edu-inst-${i}`} className="sm:col-span-2">
                <input id={`edu-inst-${i}`} className="input" value={edu.institution || ""} onChange={(e) => ops.update(i, "institution", e.target.value)} placeholder="University or school" />
              </Field>
              <Field label="Degree" id={`edu-deg-${i}`}>
                <input id={`edu-deg-${i}`} className="input" value={edu.degree || ""} onChange={(e) => ops.update(i, "degree", e.target.value)} placeholder="B.Tech" />
              </Field>
              <Field label="Field of study" id={`edu-field-${i}`}>
                <input id={`edu-field-${i}`} className="input" value={edu.field || ""} onChange={(e) => ops.update(i, "field", e.target.value)} placeholder="Computer Science" />
              </Field>
              <Field label="Graduation date" id={`edu-gd-${i}`}>
                <input id={`edu-gd-${i}`} type="month" className="input" value={edu.graduation_date || ""} onChange={(e) => ops.update(i, "graduation_date", e.target.value)} />
              </Field>
              <Field label="GPA / % (optional)" id={`edu-gpa-${i}`}>
                <input id={`edu-gpa-${i}`} className="input" value={edu.gpa || ""} onChange={(e) => ops.update(i, "gpa", e.target.value)} placeholder="8.6 / 10" maxLength={20} />
              </Field>
            </div>
          </ItemCard>
        ))
      )}
    </div>
  );
};

export default EducationForm;
