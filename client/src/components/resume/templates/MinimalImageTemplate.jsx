// Photo template — left sidebar me photo, contact, education, skills; right me baaki sections.
import { dateRange, formatDate, initials, toBullets } from "../../../lib/resumeUtils";
import { contactItems, imageSrc, orderedSections } from "./helpers";
import { MaybeLink } from "./shared";

const SideHeading = ({ children }) => <h2 className="mb-2.5 text-[11px] font-bold tracking-wider text-gray-500 uppercase">{children}</h2>;
const MainHeading = ({ children, color }) => (
  <h2 className="mb-3 text-[12px] font-bold tracking-wider uppercase" style={{ color }}>
    {children}
  </h2>
);

const MinimalImageTemplate = ({ data, accentColor }) => {
  const pi = data.personal_info || {};
  const src = imageSrc(pi.image);
  // Sidebar me fixed sections, main column user ke order me
  const SIDEBAR = ["education", "skills"];

  const main = {
    summary: () => (
      <section key="summary" className="mb-6">
        <MainHeading color={accentColor}>Summary</MainHeading>
        <p className="text-[13px] leading-relaxed text-gray-700">{data.professional_summary}</p>
      </section>
    ),
    experience: () => (
      <section key="experience" className="mb-6">
        <MainHeading color={accentColor}>Experience</MainHeading>
        <div className="space-y-4">
          {data.experience.map((exp, i) => (
            <div key={i} className="resume-entry">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-[14px] font-semibold text-gray-900">{exp.position}</h3>
                <span className="shrink-0 text-[11px] text-gray-500">{dateRange(exp.start_date, exp.end_date, exp.is_current)}</span>
              </div>
              <p className="text-[13px]" style={{ color: accentColor }}>
                {exp.company}
              </p>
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
      <section key="projects" className="mb-6">
        <MainHeading color={accentColor}>Projects</MainHeading>
        <div className="space-y-3">
          {data.projects.map((p, i) => (
            <div key={i} className="resume-entry">
              <h3 className="text-[14px] font-semibold text-gray-900">
                <MaybeLink href={p.link}>{p.name}</MaybeLink>
              </h3>
              {p.type && (
                <p className="text-[12px]" style={{ color: accentColor }}>
                  {p.type}
                </p>
              )}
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
    certifications: () => (
      <section key="certifications" className="mb-6">
        <MainHeading color={accentColor}>Certifications</MainHeading>
        <div className="space-y-1.5">
          {data.certifications.map((c, i) => (
            <div key={i} className="resume-entry flex items-baseline justify-between gap-3 text-[13px]">
              <p className="text-gray-800">
                <MaybeLink href={c.link} className="font-semibold">
                  {c.name}
                </MaybeLink>
                {c.issuer && <span className="text-gray-500"> · {c.issuer}</span>}
              </p>
              <span className="shrink-0 text-[11px] text-gray-500">{formatDate(c.date)}</span>
            </div>
          ))}
        </div>
      </section>
    ),
  };

  return (
    <div className="grid min-h-[1123px] grid-cols-[250px_1fr] text-gray-800">
      <aside className="border-r border-gray-200 bg-gray-50/70 px-7 py-10">
        {src ? (
          <img src={src} alt="" className="mx-auto mb-6 size-32 rounded-full object-cover ring-4 ring-white" />
        ) : (
          <div className="mx-auto mb-6 flex size-28 items-center justify-center rounded-full text-3xl font-semibold text-white" style={{ background: accentColor }}>
            {initials(pi.full_name)}
          </div>
        )}
        <section className="mb-7">
          <SideHeading>Contact</SideHeading>
          <div className="space-y-2 text-[12px] break-words">
            {contactItems(pi).map(({ key, icon: Icon, text, href }) => (
              <MaybeLink key={key} href={href} className="flex items-start gap-2">
                <Icon className="mt-0.5 size-3.5 shrink-0" style={{ color: accentColor }} />
                <span className="min-w-0 break-all">{text}</span>
              </MaybeLink>
            ))}
          </div>
        </section>
        {data.education?.length > 0 && (
          <section className="mb-7">
            <SideHeading>Education</SideHeading>
            <div className="space-y-3 text-[12px]">
              {data.education.map((edu, i) => (
                <div key={i} className="resume-entry">
                  <p className="font-semibold text-gray-900">
                    {edu.degree} {edu.field && `in ${edu.field}`}
                  </p>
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
        {data.skills?.length > 0 && (
          <section>
            <SideHeading>Skills</SideHeading>
            <ul className="space-y-1 text-[12px]">
              {data.skills.map((s, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full" style={{ background: accentColor }} />
                  {s}
                </li>
              ))}
            </ul>
          </section>
        )}
      </aside>
      <main className="px-9 py-10">
        <header className="mb-8">
          <h1 className="text-[32px] leading-tight font-bold tracking-wide text-gray-800">{pi.full_name || "Your Name"}</h1>
          <p className="mt-1 text-[13px] font-medium tracking-wider text-gray-500 uppercase">{pi.profession || "Profession"}</p>
        </header>
        {orderedSections(data, SIDEBAR).map((key) => main[key]())}
      </main>
    </div>
  );
};

export default MinimalImageTemplate;
