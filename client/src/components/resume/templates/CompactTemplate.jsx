// Compact Tech template — developers ke liye dense layout: chhota header, tech stack monospace me,
// zyada content ek page me aata hai. Single column = ATS-safe.
import { dateRange, formatDate, hrefOf, prettyUrl, toBullets } from "../../../lib/resumeUtils";
import { orderedSections } from "./helpers";
import { MaybeLink } from "./shared";

const MONO = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" };

const Heading = ({ children, color }) => (
  // Letter-spacing zyada ho to PDF text "S U M M A R Y" ban jaata hai — isliye sirf tracking-wider
  <h2 className="mt-4 mb-1.5 flex items-center gap-2 text-[12px] font-bold tracking-wider uppercase" style={{ color }}>
    <span className="h-3 w-1 rounded-sm" style={{ background: color }} aria-hidden="true" />
    {children}
  </h2>
);

const Bullets = ({ text }) => (
  <ul className="mt-0.5 list-disc space-y-px pl-4 text-[12.5px] leading-snug text-gray-700">
    {toBullets(text).map((b, j) => (
      <li key={j}>{b}</li>
    ))}
  </ul>
);

const CompactTemplate = ({ data, accentColor }) => {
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
      <section key="summary">
        <Heading color={accentColor}>Summary</Heading>
        <p className="text-[12.5px] leading-snug text-gray-700">{data.professional_summary}</p>
      </section>
    ),
    experience: () => (
      <section key="experience">
        <Heading color={accentColor}>Experience</Heading>
        <div className="space-y-2">
          {data.experience.map((exp, i) => (
            <div key={i} className="resume-entry">
              <div className="flex items-baseline justify-between gap-3 text-[13px]">
                <p className="text-gray-900">
                  <b>{exp.position}</b>
                  {exp.company && <span className="text-gray-600"> @ {exp.company}</span>}
                </p>
                <span className="shrink-0 text-[11.5px] text-gray-500" style={MONO}>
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
      <section key="projects">
        <Heading color={accentColor}>Projects</Heading>
        <div className="space-y-2">
          {data.projects.map((p, i) => (
            <div key={i} className="resume-entry">
              <div className="flex items-baseline justify-between gap-3 text-[13px]">
                <p className="font-bold text-gray-900">
                  <MaybeLink href={p.link}>{p.name}</MaybeLink>
                </p>
                {p.type && (
                  <span className="shrink-0 text-[11.5px]" style={{ ...MONO, color: accentColor }}>
                    {p.type}
                  </span>
                )}
              </div>
              {p.description && <Bullets text={p.description} />}
            </div>
          ))}
        </div>
      </section>
    ),
    education: () => (
      <section key="education">
        <Heading color={accentColor}>Education</Heading>
        {data.education.map((edu, i) => (
          <div key={i} className="resume-entry flex items-baseline justify-between gap-3 text-[12.5px]">
            <p className="text-gray-700">
              <b className="text-gray-900">
                {edu.degree} {edu.field && `in ${edu.field}`}
              </b>
              {edu.institution && `, ${edu.institution}`}
              {edu.gpa && ` · GPA ${edu.gpa}`}
            </p>
            <span className="shrink-0 text-[11.5px] text-gray-500" style={MONO}>
              {dateRange("", edu.graduation_date)}
            </span>
          </div>
        ))}
      </section>
    ),
    certifications: () => (
      <section key="certifications">
        <Heading color={accentColor}>Certifications</Heading>
        <ul className="space-y-px text-[12.5px] text-gray-700">
          {data.certifications.map((c, i) => (
            <li key={i} className="resume-entry flex items-baseline justify-between gap-3">
              <span>
                <MaybeLink href={c.link} className="font-semibold text-gray-900">
                  {c.name}
                </MaybeLink>
                {c.issuer && ` — ${c.issuer}`}
              </span>
              <span className="shrink-0 text-[11.5px] text-gray-500" style={MONO}>
                {formatDate(c.date)}
              </span>
            </li>
          ))}
        </ul>
      </section>
    ),
    skills: () => (
      <section key="skills">
        <Heading color={accentColor}>Tech Stack</Heading>
        <div className="flex flex-wrap gap-1">
          {data.skills.map((s, i) => (
            <span key={i} className="rounded border px-1.5 py-px text-[11.5px] text-gray-800" style={{ ...MONO, borderColor: accentColor + "55" }}>
              {s}
            </span>
          ))}
        </div>
      </section>
    ),
  };

  return (
    <div className="px-10 py-8 text-gray-800">
      <header className="flex items-end justify-between gap-6 border-b-2 pb-3" style={{ borderColor: accentColor }}>
        <div>
          <h1 className="text-[28px] leading-none font-bold tracking-tight text-gray-900">{pi.full_name || "Your Name"}</h1>
          {pi.profession && (
            <p className="mt-1.5 text-[13px] font-semibold" style={{ ...MONO, color: accentColor }}>
              {pi.profession}
            </p>
          )}
        </div>
        <div className="shrink-0 text-right text-[11.5px] leading-snug text-gray-600">
          {contact.map((c) => (
            <p key={c.text}>
              <MaybeLink href={c.href}>{c.text}</MaybeLink>
            </p>
          ))}
        </div>
      </header>
      {orderedSections(data).map((key) => sections[key]())}
    </div>
  );
};

export default CompactTemplate;
