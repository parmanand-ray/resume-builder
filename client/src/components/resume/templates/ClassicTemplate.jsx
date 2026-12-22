// Classic template — centered header, serif headings, traditional layout.
import { dateRange, formatDate, toBullets } from "../../../lib/resumeUtils";
import { contactItems, orderedSections } from "./helpers";
import { MaybeLink } from "./shared";

// Section heading (component bahar define hai taaki har render pe naya na bane)
const Heading = ({ children, color: accentColor }) => (
  <h2 className="mb-2.5 border-b pb-1 font-serif text-[15px] font-semibold tracking-wider uppercase" style={{ color: accentColor, borderColor: accentColor + "55" }}>
    {children}
  </h2>
);

const ClassicTemplate = ({ data, accentColor }) => {
  const pi = data.personal_info || {};


  // Har section ka renderer — order data.section_order se aata hai
  const sections = {
    summary: () => (
      <section key="summary" className="mb-5">
        <Heading color={accentColor}>Professional Summary</Heading>
        <p className="text-[13px] leading-relaxed text-gray-700">{data.professional_summary}</p>
      </section>
    ),
    experience: () => (
      <section key="experience" className="mb-5">
        <Heading color={accentColor}>Professional Experience</Heading>
        <div className="space-y-3.5">
          {data.experience.map((exp, i) => (
            <div key={i} className="resume-entry">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-[14px] font-semibold text-gray-900">{exp.position}</h3>
                <span className="shrink-0 text-[12px] text-gray-500">{dateRange(exp.start_date, exp.end_date, exp.is_current)}</span>
              </div>
              <p className="text-[13px] font-medium italic text-gray-600">{exp.company}</p>
              {exp.description && (
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[13px] leading-relaxed text-gray-700">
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
        <Heading color={accentColor}>Projects</Heading>
        <div className="space-y-3">
          {data.projects.map((p, i) => (
            <div key={i} className="resume-entry">
              <h3 className="text-[14px] font-semibold text-gray-900">
                <MaybeLink href={p.link}>{p.name}</MaybeLink>
                {p.type && <span className="font-normal text-gray-500"> — {p.type}</span>}
              </h3>
              {p.description && (
                <ul className="mt-0.5 list-disc space-y-0.5 pl-5 text-[13px] leading-relaxed text-gray-700">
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
    education: () => (
      <section key="education" className="mb-5">
        <Heading color={accentColor}>Education</Heading>
        <div className="space-y-2.5">
          {data.education.map((edu, i) => (
            <div key={i} className="resume-entry flex items-baseline justify-between gap-4">
              <div>
                <h3 className="text-[14px] font-semibold text-gray-900">
                  {edu.degree} {edu.field && `in ${edu.field}`}
                </h3>
                <p className="text-[13px] text-gray-600">
                  {edu.institution}
                  {edu.gpa && ` · GPA: ${edu.gpa}`}
                </p>
              </div>
              <span className="shrink-0 text-[12px] text-gray-500">{dateRange("", edu.graduation_date)}</span>
            </div>
          ))}
        </div>
      </section>
    ),
    certifications: () => (
      <section key="certifications" className="mb-5">
        <Heading color={accentColor}>Certifications</Heading>
        <div className="space-y-1.5">
          {data.certifications.map((c, i) => (
            <div key={i} className="resume-entry flex items-baseline justify-between gap-4 text-[13px]">
              <p className="text-gray-800">
                <MaybeLink href={c.link} className="font-semibold">
                  {c.name}
                </MaybeLink>
                {c.issuer && <span className="text-gray-600"> — {c.issuer}</span>}
              </p>
              <span className="shrink-0 text-[12px] text-gray-500">{formatDate(c.date)}</span>
            </div>
          ))}
        </div>
      </section>
    ),
    skills: () => (
      <section key="skills" className="mb-5">
        <Heading color={accentColor}>Core Skills</Heading>
        <p className="text-[13px] leading-relaxed text-gray-700">{data.skills.join("  •  ")}</p>
      </section>
    ),
  };

  return (
    <div className="px-12 py-10 text-gray-800">
      <header className="mb-6 text-center">
        <h1 className="font-serif text-[32px] leading-tight font-bold" style={{ color: accentColor }}>
          {pi.full_name || "Your Name"}
        </h1>
        {pi.profession && <p className="mt-0.5 text-[14px] tracking-wide text-gray-600">{pi.profession}</p>}
        <div className="mt-2.5 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[12px] text-gray-600">
          {contactItems(pi).map(({ key, icon: Icon, text, href }) => (
            <MaybeLink key={key} href={href} className="inline-flex items-center gap-1">
              <Icon className="size-3.5" style={{ color: accentColor }} />
              {text}
            </MaybeLink>
          ))}
        </div>
      </header>
      {orderedSections(data).map((key) => sections[key]())}
    </div>
  );
};

export default ClassicTemplate;
