// Sidebar template — upar full-width header, neeche do columns:
// main (summary, experience, projects) + right me tinted column (skills, education, certifications).
// DOM me main column pehle aata hai, isliye ATS parsers ise top-to-bottom sahi padhte hain.
import { dateRange, formatDate, toBullets } from "../../../lib/resumeUtils";
import { contactItems, orderedSections } from "./helpers";
import { MaybeLink } from "./shared";

const SIDE = ["skills", "education", "certifications"];

const MainHeading = ({ children, color }) => (
  <h2 className="mb-2.5 border-b-2 pb-1 text-[13px] font-bold tracking-wider text-gray-900 uppercase" style={{ borderColor: color }}>
    {children}
  </h2>
);
const SideHeading = ({ children, color }) => (
  <h2 className="mb-2 text-[12px] font-bold tracking-wider uppercase" style={{ color }}>
    {children}
  </h2>
);

const SidebarTemplate = ({ data, accentColor }) => {
  const pi = data.personal_info || {};

  const main = {
    summary: () => (
      <section key="summary" className="mb-5">
        <MainHeading color={accentColor}>Profile</MainHeading>
        <p className="text-[13px] leading-relaxed text-gray-700">{data.professional_summary}</p>
      </section>
    ),
    experience: () => (
      <section key="experience" className="mb-5">
        <MainHeading color={accentColor}>Experience</MainHeading>
        <div className="space-y-3.5">
          {data.experience.map((exp, i) => (
            <div key={i} className="resume-entry">
              <h3 className="text-[14px] font-semibold text-gray-900">{exp.position}</h3>
              <div className="flex items-baseline justify-between gap-3 text-[12px]">
                <span className="font-medium" style={{ color: accentColor }}>
                  {exp.company}
                </span>
                <span className="shrink-0 text-gray-500">{dateRange(exp.start_date, exp.end_date, exp.is_current)}</span>
              </div>
              {exp.description && (
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[13px] leading-relaxed text-gray-700">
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
      <section key="projects" className="mb-5">
        <MainHeading color={accentColor}>Projects</MainHeading>
        <div className="space-y-3">
          {data.projects.map((p, i) => (
            <div key={i} className="resume-entry">
              <h3 className="text-[14px] font-semibold text-gray-900">
                <MaybeLink href={p.link}>{p.name}</MaybeLink>
              </h3>
              {p.type && <p className="text-[12px] text-gray-500">{p.type}</p>}
              {p.description && (
                <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-[13px] leading-relaxed text-gray-700">
                  {toBullets(p.description).map((b, j) => (
                    <li key={j}>{b}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>
    ),
  };

  const side = {
    skills: () => (
      <section key="skills" className="mb-6">
        <SideHeading color={accentColor}>Skills</SideHeading>
        <div className="flex flex-wrap gap-1.5">
          {data.skills.map((s, i) => (
            <span key={i} className="rounded bg-white px-2 py-0.5 text-[12px] text-gray-800 ring-1 ring-gray-200">
              {s}
            </span>
          ))}
        </div>
      </section>
    ),
    education: () => (
      <section key="education" className="mb-6">
        <SideHeading color={accentColor}>Education</SideHeading>
        <div className="space-y-2.5 text-[12px]">
          {data.education.map((edu, i) => (
            <div key={i} className="resume-entry">
              <p className="font-semibold text-gray-900">
                {edu.degree} {edu.field && `in ${edu.field}`}
              </p>
              <p className="text-gray-700">{edu.institution}</p>
              <p className="text-gray-500">
                {dateRange("", edu.graduation_date)}
                {edu.gpa && ` · GPA ${edu.gpa}`}
              </p>
            </div>
          ))}
        </div>
      </section>
    ),
    certifications: () => (
      <section key="certifications" className="mb-6">
        <SideHeading color={accentColor}>Certifications</SideHeading>
        <div className="space-y-2 text-[12px]">
          {data.certifications.map((c, i) => (
            <div key={i} className="resume-entry">
              <MaybeLink href={c.link} className="font-semibold text-gray-900">
                {c.name}
              </MaybeLink>
              <p className="text-gray-500">{[c.issuer, formatDate(c.date)].filter(Boolean).join(" · ")}</p>
            </div>
          ))}
        </div>
      </section>
    ),
  };

  // Sidebar sections bhi user ke order me
  const sideKeys = orderedSections(data).filter((k) => SIDE.includes(k));

  return (
    <div className="resume-fill flex flex-col text-gray-800">
      <header className="px-10 pt-9 pb-6">
        <h1 className="text-[32px] leading-tight font-bold tracking-tight text-gray-900">{pi.full_name || "Your Name"}</h1>
        {pi.profession && (
          <p className="text-[15px] font-medium" style={{ color: accentColor }}>
            {pi.profession}
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-gray-600">
          {contactItems(pi).map(({ key, icon: Icon, text, href }) => (
            <MaybeLink key={key} href={href} className="inline-flex items-center gap-1.5">
              <Icon className="size-3.5" style={{ color: accentColor }} />
              {text}
            </MaybeLink>
          ))}
        </div>
      </header>
      <div className="grid flex-1 grid-cols-[1fr_235px]">
        <main className="px-10 pt-2 pb-8">{orderedSections(data, SIDE).map((key) => main[key]())}</main>
        <aside className="px-6 pt-5 pb-8" style={{ background: accentColor + "12" }}>
          {sideKeys.map((key) => side[key]())}
        </aside>
      </div>
    </div>
  );
};

export default SidebarTemplate;
