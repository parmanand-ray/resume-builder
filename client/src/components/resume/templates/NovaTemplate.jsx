// Nova template — single column, left side pe accent ki patli vertical rule.
// Modern look, lekin ATS-safe: ek hi column, real headings, koi table/image text nahi.
import { dateRange, formatDate, toBullets } from "../../../lib/resumeUtils";
import { contactItems, orderedSections } from "./helpers";
import { MaybeLink } from "./shared";

const Heading = ({ children, color }) => (
  <h2 className="mb-2.5 flex items-center gap-2 text-[12px] font-bold tracking-wider uppercase" style={{ color }}>
    {children}
    <span className="h-px flex-1 bg-gray-200" />
  </h2>
);

const Bullets = ({ text }) => (
  // Note: bullets ke liye position:relative/::before mat use karo — Chrome PDF me aisa text
  // content stream ke end me chala jaata hai aur ATS ka reading order bigad jaata hai
  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[13px] leading-relaxed text-gray-700 marker:text-gray-400">
    {toBullets(text).map((b, j) => (
      <li key={j}>{b}</li>
    ))}
  </ul>
);

const NovaTemplate = ({ data, accentColor }) => {
  const pi = data.personal_info || {};

  const sections = {
    summary: () => (
      <section key="summary" className="mb-5">
        <Heading color={accentColor}>Summary</Heading>
        <p className="text-[13px] leading-relaxed text-gray-700">{data.professional_summary}</p>
      </section>
    ),
    experience: () => (
      <section key="experience" className="mb-5">
        <Heading color={accentColor}>Experience</Heading>
        <div className="space-y-3.5">
          {data.experience.map((exp, i) => (
            <div key={i} className="resume-entry">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-[14px] font-semibold text-gray-900">
                  {exp.position}
                  {exp.company && <span className="font-medium text-gray-500"> · {exp.company}</span>}
                </h3>
                <span className="shrink-0 text-[12px] font-medium" style={{ color: accentColor }}>
                  {dateRange(exp.start_date, exp.end_date, exp.is_current)}
                </span>
              </div>
              {exp.description && <Bullets text={exp.description} />}
            </div>
          ))}
        </div>
      </section>
    ),
    projects: () => (
      <section key="projects" className="mb-5">
        <Heading color={accentColor}>Projects</Heading>
        <div className="space-y-3">
          {data.projects.map((p, i) => (
            <div key={i} className="resume-entry">
              <h3 className="text-[14px] font-semibold text-gray-900">
                <MaybeLink href={p.link}>{p.name}</MaybeLink>
                {p.type && <span className="text-[12px] font-normal text-gray-500"> — {p.type}</span>}
              </h3>
              {p.description && <Bullets text={p.description} />}
            </div>
          ))}
        </div>
      </section>
    ),
    education: () => (
      <section key="education" className="mb-5">
        <Heading color={accentColor}>Education</Heading>
        <div className="space-y-2">
          {data.education.map((edu, i) => (
            <div key={i} className="resume-entry flex items-baseline justify-between gap-4 text-[13px]">
              <p className="text-gray-700">
                <b className="text-gray-900">
                  {edu.degree} {edu.field && `in ${edu.field}`}
                </b>
                {edu.institution && ` — ${edu.institution}`}
                {edu.gpa && <span className="text-gray-500"> · GPA {edu.gpa}</span>}
              </p>
              <span className="shrink-0 text-[12px] text-gray-500">{dateRange("", edu.graduation_date)}</span>
            </div>
          ))}
        </div>
      </section>
    ),
    certifications: () => (
      <section key="certifications" className="mb-5">
        <Heading color={accentColor}>Certifications</Heading>
        <div className="space-y-1">
          {data.certifications.map((c, i) => (
            <div key={i} className="resume-entry flex items-baseline justify-between gap-4 text-[13px]">
              <p className="text-gray-700">
                <MaybeLink href={c.link} className="font-semibold text-gray-900">
                  {c.name}
                </MaybeLink>
                {c.issuer && ` — ${c.issuer}`}
              </p>
              <span className="shrink-0 text-[12px] text-gray-500">{formatDate(c.date)}</span>
            </div>
          ))}
        </div>
      </section>
    ),
    skills: () => (
      <section key="skills" className="mb-5">
        <Heading color={accentColor}>Skills</Heading>
        <p className="text-[13px] leading-relaxed text-gray-700">{data.skills.join("  •  ")}</p>
      </section>
    ),
  };

  return (
    <div className="resume-fill flex text-gray-800">
      {/* Left accent rule — sirf decoration */}
      <div className="w-2 shrink-0" style={{ background: accentColor }} />
      <div className="flex-1 px-12 py-10">
        <header className="mb-6">
          <h1 className="text-[34px] leading-tight font-extrabold tracking-tight text-gray-900">{pi.full_name || "Your Name"}</h1>
          {pi.profession && (
            <p className="mt-0.5 text-[15px] font-semibold" style={{ color: accentColor }}>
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
        {orderedSections(data).map((key) => sections[key]())}
      </div>
    </div>
  );
};

export default NovaTemplate;
