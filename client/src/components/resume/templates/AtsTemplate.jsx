// ATS Pro template (NEW) — bilkul plain single column, standard headings, koi icon/table nahi.
// ATS software (Workday, Greenhouse etc.) ise sabse aasani se parse karte hain.
import { dateRange, formatDate, prettyUrl, toBullets } from "../../../lib/resumeUtils";
import { orderedSections } from "./helpers";

const Heading = ({ children, color }) => (
  <h2 className="mt-5 mb-2 border-b border-gray-400 pb-0.5 text-[13px] font-bold tracking-wide uppercase" style={{ color }}>
    {children}
  </h2>
);

const AtsTemplate = ({ data, accentColor }) => {
  const pi = data.personal_info || {};
  const contact = [pi.location, pi.phone, pi.email, pi.linkedin && prettyUrl(pi.linkedin), pi.website && prettyUrl(pi.website)].filter(Boolean);

  const sections = {
    summary: () => (
      <section key="summary">
        <Heading color={accentColor}>Summary</Heading>
        <p className="text-[13px] leading-snug">{data.professional_summary}</p>
      </section>
    ),
    experience: () => (
      <section key="experience">
        <Heading color={accentColor}>Work Experience</Heading>
        {data.experience.map((exp, i) => (
          <div key={i} className="resume-entry mb-3">
            <div className="flex justify-between gap-4 text-[13px]">
              <p>
                <b>{exp.position}</b>
                {exp.company && `, ${exp.company}`}
              </p>
              <p className="shrink-0">{dateRange(exp.start_date, exp.end_date, exp.is_current)}</p>
            </div>
            {exp.description && (
              <ul className="mt-0.5 list-disc pl-5 text-[13px] leading-snug">
                {toBullets(exp.description).map((b, j) => (
                  <li key={j}>{b}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </section>
    ),
    projects: () => (
      <section key="projects">
        <Heading color={accentColor}>Projects</Heading>
        {data.projects.map((p, i) => (
          <div key={i} className="resume-entry mb-2.5 text-[13px]">
            <p>
              <b>{p.name}</b>
              {p.type && ` | ${p.type}`}
              {p.link && ` | ${prettyUrl(p.link)}`}
            </p>
            {p.description && (
              <ul className="list-disc pl-5 leading-snug">
                {toBullets(p.description).map((b, j) => (
                  <li key={j}>{b}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </section>
    ),
    education: () => (
      <section key="education">
        <Heading color={accentColor}>Education</Heading>
        {data.education.map((edu, i) => (
          <div key={i} className="resume-entry mb-1.5 flex justify-between gap-4 text-[13px]">
            <p>
              <b>
                {edu.degree}
                {edu.field && ` in ${edu.field}`}
              </b>
              {edu.institution && `, ${edu.institution}`}
              {edu.gpa && ` (GPA: ${edu.gpa})`}
            </p>
            <p className="shrink-0">{dateRange("", edu.graduation_date)}</p>
          </div>
        ))}
      </section>
    ),
    certifications: () => (
      <section key="certifications">
        <Heading color={accentColor}>Certifications</Heading>
        <ul className="list-disc pl-5 text-[13px] leading-snug">
          {data.certifications.map((c, i) => (
            <li key={i}>
              <b>{c.name}</b>
              {c.issuer && `, ${c.issuer}`}
              {c.date && ` (${formatDate(c.date)})`}
            </li>
          ))}
        </ul>
      </section>
    ),
    skills: () => (
      <section key="skills">
        <Heading color={accentColor}>Skills</Heading>
        <p className="text-[13px] leading-snug">{data.skills.join(", ")}</p>
      </section>
    ),
  };

  return (
    <div className="px-12 py-10 text-[13px] text-black" style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
      <header className="text-center">
        <h1 className="text-[26px] font-bold">{pi.full_name || "Your Name"}</h1>
        {pi.profession && <p className="text-[14px]">{pi.profession}</p>}
        {contact.length > 0 && <p className="mt-1 text-[12px]">{contact.join("  |  ")}</p>}
      </header>
      {orderedSections(data).map((key) => sections[key]())}
    </div>
  );
};

export default AtsTemplate;
