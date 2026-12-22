// Timeline template — experience/education ek vertical timeline pe; dates left column me.
// Ek hi reading order (date → role → bullets), isliye ATS ko bhi sahi padhta hai.
import { dateRange, formatDate, toBullets } from "../../../lib/resumeUtils";
import { contactItems, orderedSections } from "./helpers";
import { MaybeLink } from "./shared";

const Heading = ({ children, color }) => (
  <h2 className="mb-3 text-[13px] font-extrabold tracking-wider uppercase" style={{ color }}>
    {children}
  </h2>
);

// Ek timeline row: left me date, beech me dot + line, right me content
const Row = ({ date, color, last, children }) => (
  <div className="resume-entry grid grid-cols-[96px_18px_1fr]">
    <p className="pt-px pr-2 text-right text-[11.5px] leading-snug font-medium text-gray-500">{date}</p>
    <div className="relative flex justify-center">
      <span className="relative z-10 mt-1 size-2.5 rounded-full border-2 bg-white" style={{ borderColor: color }} />
      {!last && <span className="absolute top-3 bottom-0 w-px bg-gray-300" />}
    </div>
    <div className={`pl-2 ${last ? "" : "pb-3.5"}`}>{children}</div>
  </div>
);

const Bullets = ({ text }) => (
  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[13px] leading-relaxed text-gray-700">
    {toBullets(text).map((b, j) => (
      <li key={j}>{b}</li>
    ))}
  </ul>
);

const TimelineTemplate = ({ data, accentColor }) => {
  const pi = data.personal_info || {};

  const sections = {
    summary: () => (
      <section key="summary" className="mb-5">
        <Heading color={accentColor}>About</Heading>
        <p className="text-[13px] leading-relaxed text-gray-700">{data.professional_summary}</p>
      </section>
    ),
    experience: () => (
      <section key="experience" className="mb-5">
        <Heading color={accentColor}>Experience</Heading>
        {data.experience.map((exp, i) => (
          <Row key={i} date={dateRange(exp.start_date, exp.end_date, exp.is_current)} color={accentColor} last={i === data.experience.length - 1}>
            <h3 className="text-[14px] leading-snug font-semibold text-gray-900">{exp.position}</h3>
            <p className="text-[13px] font-medium" style={{ color: accentColor }}>
              {exp.company}
            </p>
            {exp.description && <Bullets text={exp.description} />}
          </Row>
        ))}
      </section>
    ),
    projects: () => (
      <section key="projects" className="mb-5">
        <Heading color={accentColor}>Projects</Heading>
        <div className="space-y-2.5 pl-[calc(114px_+_var(--spacing)*2)]">
          {data.projects.map((p, i) => (
            <div key={i} className="resume-entry">
              <h3 className="text-[14px] font-semibold text-gray-900">
                <MaybeLink href={p.link}>{p.name}</MaybeLink>
                {p.type && <span className="text-[12px] font-normal text-gray-500"> · {p.type}</span>}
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
        {data.education.map((edu, i) => (
          <Row key={i} date={dateRange("", edu.graduation_date)} color={accentColor} last={i === data.education.length - 1}>
            <h3 className="text-[14px] leading-snug font-semibold text-gray-900">
              {edu.degree} {edu.field && `in ${edu.field}`}
            </h3>
            <p className="text-[13px] text-gray-600">
              {edu.institution}
              {edu.gpa && ` · GPA ${edu.gpa}`}
            </p>
          </Row>
        ))}
      </section>
    ),
    certifications: () => (
      <section key="certifications" className="mb-5">
        <Heading color={accentColor}>Certifications</Heading>
        {data.certifications.map((c, i) => (
          <Row key={i} date={formatDate(c.date)} color={accentColor} last={i === data.certifications.length - 1}>
            <p className="text-[13px] text-gray-700">
              <MaybeLink href={c.link} className="font-semibold text-gray-900">
                {c.name}
              </MaybeLink>
              {c.issuer && ` — ${c.issuer}`}
            </p>
          </Row>
        ))}
      </section>
    ),
    skills: () => (
      <section key="skills" className="mb-5">
        <Heading color={accentColor}>Skills</Heading>
        <div className="flex flex-wrap gap-1.5">
          {data.skills.map((s, i) => (
            <span key={i} className="rounded-md px-2 py-0.5 text-[12px] font-medium text-gray-800" style={{ background: accentColor + "14" }}>
              {s}
            </span>
          ))}
        </div>
      </section>
    ),
  };

  return (
    <div className="text-gray-800">
      <header className="flex items-end justify-between gap-6 px-11 pt-10 pb-6">
        <div>
          <h1 className="text-[34px] leading-tight font-extrabold tracking-tight text-gray-900">{pi.full_name || "Your Name"}</h1>
          {pi.profession && <p className="text-[15px] font-medium text-gray-600">{pi.profession}</p>}
        </div>
        <div className="shrink-0 space-y-0.5 text-right text-[12px] text-gray-600">
          {contactItems(pi).map(({ key, icon: Icon, text, href }) => (
            <MaybeLink key={key} href={href} className="flex items-center justify-end gap-1.5">
              {text}
              <Icon className="size-3.5" style={{ color: accentColor }} />
            </MaybeLink>
          ))}
        </div>
      </header>
      <div className="mx-11 mb-6 h-1 rounded-full" style={{ background: `linear-gradient(90deg, ${accentColor}, ${accentColor}22)` }} />
      <div className="px-11 pb-10">{orderedSections(data).map((key) => sections[key]())}</div>
    </div>
  );
};

export default TimelineTemplate;
