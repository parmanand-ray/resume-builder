// Executive template (NEW) — accent tinted right sidebar, bold name block, strong hierarchy.
import { dateRange, formatDate, toBullets } from "../../../lib/resumeUtils";
import { contactItems, orderedSections } from "./helpers";
import { MaybeLink } from "./shared";

const Heading = ({ children, color }) => (
  <h2 className="mb-3 border-b-2 pb-1 text-[13px] font-extrabold tracking-wider text-gray-900 uppercase" style={{ borderColor: color }}>
    {children}
  </h2>
);

const ExecutiveTemplate = ({ data, accentColor }) => {
  const pi = data.personal_info || {};
  const SIDEBAR = ["skills", "education"];

  const main = {
    summary: () => (
      <section key="summary" className="mb-6">
        <Heading color={accentColor}>Executive Summary</Heading>
        <p className="text-[13px] leading-relaxed text-gray-700">{data.professional_summary}</p>
      </section>
    ),
    experience: () => (
      <section key="experience" className="mb-6">
        <Heading color={accentColor}>Experience</Heading>
        <div className="space-y-4">
          {data.experience.map((exp, i) => (
            <div key={i} className="resume-entry">
              <h3 className="text-[15px] font-bold text-gray-900">{exp.position}</h3>
              <div className="flex items-baseline justify-between gap-3 text-[12.5px]">
                <span className="font-semibold" style={{ color: accentColor }}>
                  {exp.company}
                </span>
                <span className="shrink-0 text-gray-500">{dateRange(exp.start_date, exp.end_date, exp.is_current)}</span>
              </div>
              {exp.description && (
                <ul className="mt-1.5 space-y-1 text-[13px] leading-relaxed text-gray-700">
                  {toBullets(exp.description).map((b, j) => (
                    <li key={j} className="flex gap-2">
                      <span className="mt-[7px] size-1.5 shrink-0 rotate-45" style={{ background: accentColor }} />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>
    ),
    projects: () => (
      <section key="projects" className="mb-6">
        <Heading color={accentColor}>Key Projects</Heading>
        <div className="space-y-3">
          {data.projects.map((p, i) => (
            <div key={i} className="resume-entry">
              <h3 className="text-[14px] font-bold text-gray-900">
                <MaybeLink href={p.link}>{p.name}</MaybeLink>
                {p.type && <span className="text-[12px] font-medium text-gray-500"> · {p.type}</span>}
              </h3>
              {p.description && <p className="text-[13px] leading-relaxed whitespace-pre-line text-gray-700">{p.description}</p>}
            </div>
          ))}
        </div>
      </section>
    ),
    certifications: () => (
      <section key="certifications" className="mb-6">
        <Heading color={accentColor}>Certifications</Heading>
        <div className="space-y-1.5">
          {data.certifications.map((c, i) => (
            <div key={i} className="resume-entry flex items-baseline justify-between gap-3 text-[13px]">
              <p className="text-gray-800">
                <MaybeLink href={c.link} className="font-bold">
                  {c.name}
                </MaybeLink>
                {c.issuer && <span className="text-gray-500"> · {c.issuer}</span>}
              </p>
              <span className="shrink-0 text-[12px] text-gray-500">{formatDate(c.date)}</span>
            </div>
          ))}
        </div>
      </section>
    ),
  };

  return (
    <div className="grid min-h-[1123px] grid-cols-[1fr_240px] text-gray-800">
      <main className="px-11 py-10">
        <header className="mb-7">
          <h1 className="text-[36px] leading-[1.05] font-extrabold tracking-tight text-gray-900">{pi.full_name || "Your Name"}</h1>
          {pi.profession && (
            <p className="mt-2 inline-block rounded px-2 py-0.5 text-[13px] font-bold tracking-wide text-white uppercase" style={{ background: accentColor }}>
              {pi.profession}
            </p>
          )}
        </header>
        {orderedSections(data, SIDEBAR).map((key) => main[key]())}
      </main>
      <aside className="px-6 py-10" style={{ background: accentColor + "12" }}>
        <section className="mb-7">
          <h2 className="mb-2.5 text-[11px] font-extrabold tracking-wider uppercase" style={{ color: accentColor }}>
            Contact
          </h2>
          <div className="space-y-2 text-[12px]">
            {contactItems(pi).map(({ key, icon: Icon, text, href }) => (
              <MaybeLink key={key} href={href} className="flex items-start gap-2">
                <Icon className="mt-0.5 size-3.5 shrink-0" style={{ color: accentColor }} />
                <span className="min-w-0 break-all">{text}</span>
              </MaybeLink>
            ))}
          </div>
        </section>
        {data.skills?.length > 0 && (
          <section className="mb-7">
            <h2 className="mb-2.5 text-[11px] font-extrabold tracking-wider uppercase" style={{ color: accentColor }}>
              Expertise
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {data.skills.map((s, i) => (
                <span key={i} className="rounded border bg-white px-2 py-0.5 text-[11.5px] font-medium text-gray-700" style={{ borderColor: accentColor + "40" }}>
                  {s}
                </span>
              ))}
            </div>
          </section>
        )}
        {data.education?.length > 0 && (
          <section>
            <h2 className="mb-2.5 text-[11px] font-extrabold tracking-wider uppercase" style={{ color: accentColor }}>
              Education
            </h2>
            <div className="space-y-3 text-[12px]">
              {data.education.map((edu, i) => (
                <div key={i} className="resume-entry">
                  <p className="font-bold text-gray-900">{edu.degree}</p>
                  {edu.field && <p className="text-gray-700">{edu.field}</p>}
                  <p className="text-gray-600">{edu.institution}</p>
                  <p className="text-[11px] text-gray-500">
                    {dateRange("", edu.graduation_date)}
                    {edu.gpa && ` · GPA ${edu.gpa}`}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </aside>
    </div>
  );
};

export default ExecutiveTemplate;
