// Modern template — accent color ka bold header, skill pills, timeline style experience.
import { dateRange, formatDate, toBullets } from "../../../lib/resumeUtils";
import { contactItems, orderedSections } from "./helpers";
import { MaybeLink } from "./shared";

// Section heading (component bahar define hai taaki har render pe naya na bane)
const Heading = ({ children, color: accentColor }) => (
  <h2 className="mb-3 flex items-center gap-3 text-[13px] font-bold tracking-wider text-gray-900 uppercase">
    <span className="h-[3px] w-6 rounded-full" style={{ background: accentColor }} />
    {children}
  </h2>
);

const ModernTemplate = ({ data, accentColor }) => {
  const pi = data.personal_info || {};


  const sections = {
    summary: () => (
      <section key="summary" className="mb-6">
        <Heading color={accentColor}>Profile</Heading>
        <p className="text-[13px] leading-relaxed text-gray-700">{data.professional_summary}</p>
      </section>
    ),
    experience: () => (
      <section key="experience" className="mb-6">
        <Heading color={accentColor}>Experience</Heading>
        <div className="space-y-4">
          {data.experience.map((exp, i) => (
            // Dot float se (absolute/relative nahi) — taaki PDF me text ka reading order sahi rahe (ATS)
            <div key={i} className="resume-entry border-l-2 pl-4" style={{ borderColor: accentColor + "40" }}>
              <span className="float-left mt-1.5 -ml-[calc(var(--spacing)*4_+_6px)] size-2 rounded-full" style={{ background: accentColor }} aria-hidden="true" />
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-[15px] font-semibold text-gray-900">{exp.position}</h3>
                  <p className="text-[13px] font-medium" style={{ color: accentColor }}>
                    {exp.company}
                  </p>
                </div>
                <span className="shrink-0 rounded bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600">
                  {dateRange(exp.start_date, exp.end_date, exp.is_current)}
                </span>
              </div>
              {exp.description && (
                <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-[13px] leading-relaxed text-gray-700">
                  {toBullets(exp.description).map((b, j) => (
                    <li key={j}>{b}</li>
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
        <Heading color={accentColor}>Projects</Heading>
        <div className="grid grid-cols-2 gap-3">
          {data.projects.map((p, i) => (
            <div key={i} className="resume-entry rounded-lg border border-gray-200 p-3">
              <h3 className="text-[14px] font-semibold text-gray-900">
                <MaybeLink href={p.link}>{p.name}</MaybeLink>
              </h3>
              {p.type && (
                <p className="text-[11px] font-medium" style={{ color: accentColor }}>
                  {p.type}
                </p>
              )}
              {p.description && <p className="mt-1 text-[12px] leading-relaxed whitespace-pre-line text-gray-700">{p.description}</p>}
            </div>
          ))}
        </div>
      </section>
    ),
    education: () => (
      <section key="education" className="mb-6">
        <Heading color={accentColor}>Education</Heading>
        <div className="space-y-3">
          {data.education.map((edu, i) => (
            <div key={i} className="resume-entry flex items-start justify-between gap-4">
              <div>
                <h3 className="text-[14px] font-semibold text-gray-900">
                  {edu.degree} {edu.field && `in ${edu.field}`}
                </h3>
                <p className="text-[13px]" style={{ color: accentColor }}>
                  {edu.institution}
                </p>
              </div>
              <div className="shrink-0 text-right text-[12px] text-gray-600">
                <p>{dateRange("", edu.graduation_date)}</p>
                {edu.gpa && <p>GPA: {edu.gpa}</p>}
              </div>
            </div>
          ))}
        </div>
      </section>
    ),
    certifications: () => (
      <section key="certifications" className="mb-6">
        <Heading color={accentColor}>Certifications</Heading>
        <div className="grid grid-cols-2 gap-x-6 gap-y-2">
          {data.certifications.map((c, i) => (
            <div key={i} className="resume-entry text-[13px]">
              <p className="font-semibold text-gray-900">
                <MaybeLink href={c.link}>{c.name}</MaybeLink>
              </p>
              <p className="text-[12px] text-gray-600">{[c.issuer, formatDate(c.date)].filter(Boolean).join(" · ")}</p>
            </div>
          ))}
        </div>
      </section>
    ),
    skills: () => (
      <section key="skills" className="mb-6">
        <Heading color={accentColor}>Skills</Heading>
        <div className="flex flex-wrap gap-1.5">
          {data.skills.map((s, i) => (
            <span key={i} className="rounded-full px-3 py-1 text-[12px] font-medium" style={{ background: accentColor + "18", color: accentColor }}>
              {s}
            </span>
          ))}
        </div>
      </section>
    ),
  };

  return (
    <div className="text-gray-800">
      <header className="px-12 pt-10 pb-8 text-white" style={{ background: accentColor }}>
        <h1 className="text-[34px] leading-tight font-bold tracking-tight">{pi.full_name || "Your Name"}</h1>
        {pi.profession && <p className="mt-1 text-[15px] font-medium text-white/90">{pi.profession}</p>}
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[12px] text-white/95">
          {contactItems(pi).map(({ key, icon: Icon, text, href }) => (
            <MaybeLink key={key} href={href} className="inline-flex items-center gap-1.5">
              <Icon className="size-3.5" />
              {text}
            </MaybeLink>
          ))}
        </div>
      </header>
      <div className="px-12 py-8">{orderedSections(data).map((key) => sections[key]())}</div>
    </div>
  );
};

export default ModernTemplate;
