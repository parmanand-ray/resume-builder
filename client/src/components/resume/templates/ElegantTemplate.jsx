// Elegant template — serif headings (Lora), centered naam, heading ke dono taraf patli lines.
// Classic se zyada refined/premium feel; single column = ATS-safe.
import { dateRange, formatDate, hrefOf, prettyUrl, toBullets } from "../../../lib/resumeUtils";
import { orderedSections } from "./helpers";
import { MaybeLink } from "./shared";

const Heading = ({ children, color }) => (
  <h2 className="mb-3 flex items-center gap-3 font-serif text-[15px] font-semibold tracking-wider uppercase" style={{ color }}>
    <span className="h-px flex-1" style={{ background: color + "55" }} />
    {children}
    <span className="h-px flex-1" style={{ background: color + "55" }} />
  </h2>
);

const ElegantTemplate = ({ data, accentColor }) => {
  const pi = data.personal_info || {};
  const contact = [
    pi.email && { text: pi.email, href: `mailto:${pi.email}` },
    pi.phone && { text: pi.phone },
    pi.location && { text: pi.location },
    pi.linkedin && { text: prettyUrl(pi.linkedin), href: hrefOf(pi.linkedin) },
    pi.website && { text: prettyUrl(pi.website), href: hrefOf(pi.website) },
  ].filter(Boolean);

  const sections = {
    summary: () => (
      <section key="summary" className="mb-5">
        <Heading color={accentColor}>Profile</Heading>
        <p className="text-center text-[13px] leading-relaxed text-gray-700">{data.professional_summary}</p>
      </section>
    ),
    experience: () => (
      <section key="experience" className="mb-5">
        <Heading color={accentColor}>Experience</Heading>
        <div className="space-y-3.5">
          {data.experience.map((exp, i) => (
            <div key={i} className="resume-entry">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-serif text-[15px] font-semibold text-gray-900">{exp.position}</h3>
                <span className="shrink-0 text-[12px] text-gray-500 italic">{dateRange(exp.start_date, exp.end_date, exp.is_current)}</span>
              </div>
              <p className="text-[13px] font-medium tracking-wide text-gray-600 uppercase">{exp.company}</p>
              {exp.description && (
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[13px] leading-relaxed text-gray-700 marker:text-gray-400">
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
              <h3 className="font-serif text-[14px] font-semibold text-gray-900">
                <MaybeLink href={p.link}>{p.name}</MaybeLink>
                {p.type && <span className="font-sans text-[12px] font-normal text-gray-500 italic"> · {p.type}</span>}
              </h3>
              {p.description && (
                <ul className="mt-0.5 list-disc space-y-0.5 pl-5 text-[13px] leading-relaxed text-gray-700 marker:text-gray-400">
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
        <div className="space-y-2">
          {data.education.map((edu, i) => (
            <div key={i} className="resume-entry flex items-baseline justify-between gap-4">
              <div>
                <h3 className="font-serif text-[14px] font-semibold text-gray-900">
                  {edu.degree} {edu.field && `in ${edu.field}`}
                </h3>
                <p className="text-[13px] text-gray-600">
                  {edu.institution}
                  {edu.gpa && ` · GPA ${edu.gpa}`}
                </p>
              </div>
              <span className="shrink-0 text-[12px] text-gray-500 italic">{dateRange("", edu.graduation_date)}</span>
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
            <div key={i} className="resume-entry flex items-baseline justify-between gap-4 text-[13px] text-gray-700">
              <p>
                <MaybeLink href={c.link} className="font-semibold text-gray-900">
                  {c.name}
                </MaybeLink>
                {c.issuer && <span className="italic"> — {c.issuer}</span>}
              </p>
              <span className="shrink-0 text-[12px] text-gray-500 italic">{formatDate(c.date)}</span>
            </div>
          ))}
        </div>
      </section>
    ),
    skills: () => (
      <section key="skills" className="mb-5">
        <Heading color={accentColor}>Skills</Heading>
        <p className="text-center text-[13px] leading-relaxed text-gray-700">{data.skills.join("  ·  ")}</p>
      </section>
    ),
  };

  return (
    <div className="px-14 py-11 text-gray-800">
      <header className="mb-6 text-center">
        <h1 className="font-serif text-[36px] leading-tight font-semibold tracking-wide text-gray-900">{pi.full_name || "Your Name"}</h1>
        {pi.profession && (
          <p className="mt-1 text-[13px] font-medium tracking-wider uppercase" style={{ color: accentColor }}>
            {pi.profession}
          </p>
        )}
        <p className="mt-3 text-[12px] text-gray-600">
          {contact.map((c, i) => (
            <span key={c.text}>
              {i > 0 && <span className="mx-2 text-gray-300">|</span>}
              <MaybeLink href={c.href}>{c.text}</MaybeLink>
            </span>
          ))}
        </p>
      </header>
      {orderedSections(data).map((key) => sections[key]())}
    </div>
  );
};

export default ElegantTemplate;
