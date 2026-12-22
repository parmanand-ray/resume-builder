// Certifications form — course/certificate ka naam, issuer, date aur optional link.
import { Award, Plus } from "lucide-react";
import EmptyState from "../ui/EmptyState";
import { listOps } from "../../lib/listOps";
import { Field, ItemCard, SectionHeader } from "./FormKit";

const NEW_CERT = { name: "", issuer: "", date: "", link: "" };

const CertificationsForm = ({ data = [], onChange }) => {
  const ops = listOps(data, onChange);
  const addBtn = (
    <button type="button" onClick={() => ops.add({ ...NEW_CERT })} className="btn btn-sm btn-secondary">
      <Plus className="size-3.5" /> Add certification
    </button>
  );

  return (
    <div className="space-y-4">
      <SectionHeader title="Certifications" subtitle="Courses, certificates and trainings" action={data.length > 0 && addBtn} />
      {data.length === 0 ? (
        <EmptyState icon={Award} title="No certifications added yet" text="Add online courses, certificates or trainings you have completed." action={addBtn} />
      ) : (
        data.map((c, i) => (
          <ItemCard key={i} index={i} count={data.length} onMove={ops.move} onRemove={ops.remove} title={c.name || `Certification #${i + 1}`} subtitle={c.issuer}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Certification name" id={`cert-name-${i}`} className="sm:col-span-2">
                <input id={`cert-name-${i}`} className="input" value={c.name || ""} onChange={(e) => ops.update(i, "name", e.target.value)} placeholder="Certification or course name" />
              </Field>
              <Field label="Issued by" id={`cert-issuer-${i}`}>
                <input id={`cert-issuer-${i}`} className="input" value={c.issuer || ""} onChange={(e) => ops.update(i, "issuer", e.target.value)} placeholder="Organization" />
              </Field>
              <Field label="Date" id={`cert-date-${i}`}>
                <input id={`cert-date-${i}`} type="month" className="input" value={c.date || ""} onChange={(e) => ops.update(i, "date", e.target.value)} />
              </Field>
              <Field label="Credential link (optional)" id={`cert-link-${i}`} className="sm:col-span-2">
                <input id={`cert-link-${i}`} className="input" value={c.link || ""} onChange={(e) => ops.update(i, "link", e.target.value)} placeholder="https://..." />
              </Field>
            </div>
          </ItemCard>
        ))
      )}
    </div>
  );
};

export default CertificationsForm;
