// "About the developer" page — naye design system ke saath, content wahi purana.
import { Code, Database, Globe, Mail, Phone, Terminal } from "lucide-react";
import { FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa6";
import PublicNavbar from "../components/layout/PublicNavbar";
import SiteFooter from "../components/layout/SiteFooter";

const PROJECTS = [
  { name: "WanderLust", text: "Full-stack room rental platform using Node.js, Express (MVC) and MongoDB.", tags: ["Express.js", "MVC", "MongoDB"] },
  { name: "Weather Info App", text: "React and Material UI integration with real-time weather data.", tags: ["React", "Material UI"] },
  { name: "Simon Says Game", text: "Event-driven JavaScript game with progressive difficulty scaling.", tags: ["JavaScript", "DOM"] },
];

const SKILLS = [
  { icon: Code, title: "Frontend", text: "React, Tailwind CSS, Material UI, responsive UI" },
  { icon: Terminal, title: "Backend", text: "Node.js, Express, REST APIs, JWT auth" },
  { icon: Database, title: "Database", text: "MongoDB, Mongoose, MySQL basics" },
  { icon: Globe, title: "Web", text: "SEO-friendly sites, PHP, deployment on Render/Vercel" },
];

const SOCIALS = [
  { href: "https://github.com/parmanand-ray", icon: FaGithub, label: "GitHub" },
  { href: "https://linkedin.com/in/parmanand-ray", icon: FaLinkedin, label: "LinkedIn" },
  { href: "https://www.instagram.com/parmanand_ray_01/", icon: FaInstagram, label: "Instagram" },
];

const ParmanandPortfolio = () => (
  <div className="min-h-screen bg-white dark:bg-slate-950">
    <PublicNavbar />

    {/* Hero */}
    <section className="relative overflow-hidden border-b border-slate-100 dark:border-slate-900">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[700px] max-w-[200vw] -translate-x-1/2 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-500/10" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-[1fr_auto] lg:py-24">
        <div className="text-center md:text-left">
          <p className="eyebrow">About the developer</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
            Hi, I'm <span className="text-brand-600 dark:text-brand-400">Parmanand Ray</span>
          </h1>
          <p className="mt-2 text-xl font-semibold text-slate-700 dark:text-slate-300">Full Stack Web Developer</p>
          <p className="mx-auto mt-5 max-w-xl leading-relaxed text-slate-600 md:mx-0 dark:text-slate-400">
            B.Tech (CSE) graduate focused on dynamic, SEO-friendly web applications. I build and customize professional platforms with Node.js, Express and React — ProResume AI is one of them.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start">
            <a href="mailto:Parmanand.raay@gmail.com" className="btn btn-primary">
              <Mail className="size-4" /> Contact me
            </a>
            <a href="https://parmanand-ray.vercel.app/" target="_blank" rel="noreferrer" className="btn btn-secondary">
              View portfolio
            </a>
          </div>
        </div>
        <div className="relative mx-auto">
          <div className="size-56 overflow-hidden rounded-full border-8 border-white shadow-2xl ring-1 ring-slate-200 sm:size-64 dark:border-slate-900 dark:ring-slate-800">
            <img src="/image.jpeg" alt="Parmanand Ray" className="h-full w-full object-cover" />
          </div>
          {["React", "Node", "PHP"].map((t, i) => (
            <span key={t} className={`card absolute px-3 py-1.5 text-xs font-bold shadow-lg ${["-top-1 -right-2", "bottom-6 -left-6", "-bottom-2 right-8"][i]}`}>
              {t}
            </span>
          ))}
        </div>
      </div>
    </section>

    {/* Skills */}
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h2 className="section-title text-center">What I work with</h2>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {SKILLS.map(({ icon: Icon, title, text }) => (
          <div key={title} className="card p-6">
            <span className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
              <Icon className="size-5" />
            </span>
            <h3 className="mt-4 font-bold">{title}</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{text}</p>
          </div>
        ))}
      </div>
    </section>

    {/* Projects */}
    <section className="border-y border-slate-100 bg-slate-50/60 py-16 dark:border-slate-900 dark:bg-slate-900/30">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="eyebrow">Portfolio</p>
        <h2 className="section-title mt-2">Featured work</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {PROJECTS.map((p) => (
            <div key={p.name} className="card p-6 transition-all hover:-translate-y-1 hover:shadow-lg">
              <h3 className="text-lg font-bold">{p.name}</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{p.text}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {p.tags.map((t) => (
                  <span key={t} className="chip bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Contact */}
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="card flex flex-col items-center justify-between gap-6 p-6 sm:p-8 md:flex-row">
        <div className="space-y-3 text-center md:text-left">
          <h2 className="text-2xl font-extrabold">Let's work together</h2>
          <a href="mailto:Parmanand.raay@gmail.com" className="flex min-h-10 items-center justify-center gap-2 text-sm break-all text-slate-600 hover:text-brand-600 md:justify-start dark:text-slate-300">
            <Mail className="size-4 shrink-0" /> Parmanand.raay@gmail.com
          </a>
          <p className="flex items-center justify-center gap-2 text-sm text-slate-600 md:justify-start dark:text-slate-300">
            <Phone className="size-4" /> +91 8294952890
          </p>
          <p className="text-sm text-slate-500">Sandip University, Madhubani · Bihar</p>
        </div>
        <div className="flex gap-2">
          {SOCIALS.map(({ href, icon: Icon, label }) => (
            <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="flex size-12 items-center justify-center rounded-full bg-slate-900 text-white transition-colors hover:bg-brand-600 dark:bg-slate-800">
              <Icon className="size-5" />
            </a>
          ))}
        </div>
      </div>
    </section>

    <SiteFooter />
  </div>
);

export default ParmanandPortfolio;
