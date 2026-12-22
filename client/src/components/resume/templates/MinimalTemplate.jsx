// Minimal template — light typography, bahut saara white space, left-aligned labels.
import { dateRange, formatDate, toBullets } from "../../../lib/resumeUtils";
import { contactItems, orderedSections } from "./helpers";
import { MaybeLink } from "./shared";

// Left column me section ka naam, right me content
const Row = ({ label, color, children }) => (
  <section className="mb-7 grid grid-cols-[130px_1fr] gap-6">
    <h2 className="pt-0.5 text-[11px] font-semibold tracking-wider uppercase" style={{ color }}>
      {label}
    </h2>
    <div>{children}</div>
  </section>
);

const MinimalTemplate = ({ data, accentColor }) => {
  const pi = data.personal_info || {};

  const sections = {
    summary: () => (
      <Row key="summary" label="About" color={accentColor}>
        <p className="text-[13px] leading-relaxed font-light text-gray-700">{data.professional_summary}</p>
      </Row>
    ),
    experience: () => (
      <Row key="experience" label="Experience" color={accentColor}>
        <div className="space-y-5">
          {data.experience.map((exp, i) => (
            <div key={i} className="resume-entry">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-[15px] font-medium text-gray-900">{exp.position}</h3>
                <span className="shrink-0 text-[12px] font-light text-gray-500">{dateRange(exp.start_date, exp.end_date, exp.is_current)}</span>
              </div>
              <p className="text-[13px] text-gray-500">{exp.company}</p>
              {exp.description && (
                <ul className="mt-1.5 space-y-0.5 text-[13px] leading-relaxed font-light text-gray-700">
                  {toBullets(exp.description).map((b, j) => (
                    <li key={j}>— {b}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </Row>
    ),
    projects: () => (
      <Row key="projects" label="Projects" color={accentColor}>
        <div className="space-y-3">
          {data.projects.map((p, i) => (
            <div key={i} className="resume-entry">
              <h3 className="text-[14px] font-medium text-gray-900">
                <MaybeLink href={p.link}>{p.name}</MaybeLink>
                {p.type && <span className="font-light text-gray-500"> · {p.type}</span>}
              </h3>
              {p.description && <p className="text-[13px] leading-relaxed font-light whitespace-pre-line text-gray-700">{p.description}</p>}
            </div>
          ))}
        </div>
      </Row>
    ),
    education: () => (
      <Row key="education" label="Education" color={accentColor}>
        <div className="space-y-3">
          {data.education.map((edu, i) => (
            <div key={i} className="resume-entry flex items-baseline justify-between gap-4">
              <div>
                <h3 className="text-[14px] font-medium text-gray-900">
                  {edu.degree} {edu.field && `in ${edu.field}`}
                </h3>
                <p className="text-[13px] font-light text-gray-600">
                  {edu.institution}
                  {edu.gpa && ` · GPA ${edu.gpa}`}
                </p>
              </div>
              <span className="shrink-0 text-[12px] font-light text-gray-500">{dateRange("", edu.graduation_date)}</span>
            </div>
          ))}
        </div>
      </Row>
    ),
    certifications: () => (
      <Row key="certifications" label="Certifications" color={accentColor}>
        <div className="space-y-1.5">
          {data.certifications.map((c, i) => (
            <div key={i} className="resume-entry flex items-baseline justify-between gap-4 text-[13px]">
              <p className="text-gray-800">
                <MaybeLink href={c.link}>{c.name}</MaybeLink>
                {c.issuer && <span className="font-light text-gray-500"> · {c.issuer}</span>}
              </p>
              <span className="shrink-0 text-[12px] font-light text-gray-500">{formatDate(c.date)}</span>
            </div>
          ))}
        </div>
      </Row>
    ),
    skills: () => (
      <Row key="skills" label="Skills" color={accentColor}>
        <p className="text-[13px] leading-relaxed font-light text-gray-700">{data.skills.join(" · ")}</p>
      </Row>
    ),
  };

  return (
    <div className="px-14 py-12 text-gray-900">
      <header className="mb-10">
        <h1 className="text-[38px] leading-none font-extralight tracking-tight">{pi.full_name || "Your Name"}</h1>
        {pi.profession && (
          <p className="mt-2 text-[14px] font-medium" style={{ color: accentColor }}>
            {pi.profession}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[12px] font-light text-gray-600">
          {contactItems(pi).map(({ key, text, href }) => (
            <MaybeLink key={key} href={href}>
              {text}
            </MaybeLink>
          ))}
        </div>
      </header>
      {orderedSections(data).map((key) => sections[key]())}
    </div>
  );
};

export default MinimalTemplate;
