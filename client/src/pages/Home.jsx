// Landing page — hero, features, templates gallery, ATS checker intro, steps, testimonials, CTA.
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  Eye,
  FileSearch,
  Gauge,
  LayoutTemplate,
  ListOrdered,
  Palette,
  Share2,
  Sparkles,
  Star,
  Upload,
  Wand2,
} from "lucide-react";
import PublicNavbar from "../components/layout/PublicNavbar";
import SiteFooter from "../components/layout/SiteFooter";
import { ScaledResume } from "../components/resume/ResumePreview";
import { SAMPLE_RESUME, TEMPLATES } from "../lib/constants";

const FEATURES = [
  { icon: Eye, title: "Live side-by-side preview", text: "Har keystroke turant A4 page pe dikhta hai — page-break markers ke saath.", color: "text-sky-600 bg-sky-50 dark:bg-sky-500/10 dark:text-sky-400" },
  { icon: Gauge, title: "ATS score & keyword match", text: "Job description paste karo, missing keywords aur score turant dekho.", color: "text-brand-600 bg-brand-50 dark:bg-brand-500/10 dark:text-brand-400" },
  { icon: LayoutTemplate, title: "6 pro templates", text: "Classic se Executive tak — ek click me switch, data same rehta hai.", color: "text-violet-600 bg-violet-50 dark:bg-violet-500/10 dark:text-violet-400" },
  { icon: Wand2, title: "AI writing assistant", text: "Summary aur bullets ko action verbs ke saath AI se polish karo.", color: "text-fuchsia-600 bg-fuchsia-50 dark:bg-fuchsia-500/10 dark:text-fuchsia-400" },
  { icon: ListOrdered, title: "Reorder sections", text: "Fresher ho to Education upar, experienced ho to Experience — tum decide karo.", color: "text-amber-600 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-400" },
  { icon: Share2, title: "Share & download", text: "Public link share karo ya text-based PDF download karo jo ATS padh sake.", color: "text-rose-600 bg-rose-50 dark:bg-rose-500/10 dark:text-rose-400" },
];

const STEPS = [
  { icon: Upload, title: "Start or import", text: "Blank resume banao ya purana PDF upload karo — details auto-fill ho jayengi." },
  { icon: Palette, title: "Fill & design", text: "Sections bharo, template aur accent color chuno, order set karo." },
  { icon: Download, title: "Check & download", text: "ATS score 80+ karo, phir PDF download ya link share karo." },
];

const TESTIMONIALS = [
  { name: "Priya Verma", role: "Frontend Developer", text: "ATS checker ne 6 missing keywords dikhaye. Fix karne ke 1 hafte me 3 interview calls aaye!" },
  { name: "Rohit Kumar", role: "Final-year B.Tech", text: "Fresher ke liye Education ko upar move karna bahut kaam aaya. Templates bahut clean hain." },
  { name: "Sneha Iyer", role: "Product Analyst", text: "Live preview aur dark mode dono mast hain. 15 minute me poora resume ready tha." },
];

// Landing page ke liye template-wise sample accent colors
const SHOWCASE_COLORS = ["#0F766E", "#2563EB", "#111827", "#7C3AED", "#B45309", "#334155"];

const Home = () => {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <PublicNavbar />

      {/* ---------------- HERO ---------------- */}
      <section className="relative overflow-hidden">
        {/* Background glow + grid */}
        <div className="pointer-events-none absolute inset-0 -z-0">
          <div className="absolute -top-40 left-1/2 h-[520px] w-[900px] max-w-[200vw] -translate-x-1/2 rounded-full bg-gradient-to-br from-brand-200/60 via-teal-100/40 to-sky-100/30 blur-3xl dark:from-brand-500/15 dark:via-teal-500/10 dark:to-sky-500/5" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.12)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)] bg-[size:44px_44px]" />
        </div>

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pt-14 pb-20 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-20">
          <div className="text-center lg:text-left">
            <span className="chip border border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300">
              <Sparkles className="size-3.5" /> New: ATS keyword checker + 2 templates
            </span>
            <h1 className="mt-5 text-4xl leading-[1.08] font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
              Land more interviews with an{" "}
              <span className="bg-gradient-to-r from-brand-600 to-teal-500 bg-clip-text text-transparent dark:from-brand-400 dark:to-teal-300">ATS-ready</span> resume
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg lg:mx-0 dark:text-slate-300">
              Live preview, recruiter-approved templates, AI writing help and a keyword checker that tells you exactly what's missing — all free.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <Link to="/app?state=register" className="btn btn-primary px-6 py-3 text-base">
                Build my resume — free <ArrowRight className="size-4" />
              </Link>
              <a href="#templates" className="btn btn-secondary px-6 py-3 text-base">
                Browse templates
              </a>
            </div>
            <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-slate-500 lg:justify-start dark:text-slate-400">
              {["No credit card", "Text-based PDF", "Dark mode"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-brand-600 dark:text-brand-400" /> {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Hero visual: asli template ka live render + floating cards */}
          <div className="relative mx-auto w-full max-w-[460px]">
            <div className="rotate-1 overflow-hidden rounded-xl bg-white shadow-2xl ring-1 shadow-slate-900/15 ring-slate-200 transition-transform duration-500 hover:rotate-0 dark:ring-slate-700">
              <div className="pointer-events-none max-h-[560px] overflow-hidden" aria-hidden="true">
                <ScaledResume data={{ ...SAMPLE_RESUME, template: "modern", accent_color: "#0F766E" }} />
              </div>
            </div>
            <div className="card absolute -bottom-6 -left-3 flex items-center gap-3 px-4 py-3 shadow-xl sm:-left-10">
              <div className="relative flex size-12 items-center justify-center rounded-full" style={{ background: "conic-gradient(#059669 0 86%, #e2e8f0 86% 100%)" }}>
                <span className="flex size-9 items-center justify-center rounded-full bg-white text-sm font-bold text-brand-700 dark:bg-slate-900 dark:text-brand-400">86</span>
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">ATS Score</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">18/21 keywords matched</p>
              </div>
            </div>
            <div className="card absolute -top-4 -right-2 flex items-center gap-2 px-3 py-2 text-xs font-semibold text-violet-700 shadow-lg sm:-right-8 dark:text-violet-300">
              <Wand2 className="size-4" /> AI improved 3 bullets
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- FEATURES ---------------- */}
      <section id="features" className="scroll-mt-20 border-t border-slate-100 bg-slate-50/60 py-20 dark:border-slate-900 dark:bg-slate-900/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Features</p>
            <h2 className="section-title mt-3">Everything you need to get shortlisted</h2>
            <p className="mt-4 text-slate-600 dark:text-slate-400">Resume banana ab guesswork nahi — har feature recruiters aur ATS dono ko dhyan me rakh ke banaya gaya hai.</p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, text, color }) => (
              <div key={title} className="card group p-6 transition-all hover:-translate-y-1 hover:shadow-lg">
                <span className={`flex size-11 items-center justify-center rounded-xl ${color}`}>
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- TEMPLATES ---------------- */}
      <section id="templates" className="scroll-mt-20 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Templates</p>
              <h2 className="section-title mt-3">Pick a look. Switch anytime.</h2>
            </div>
            <Link to="/app?state=register" className="btn btn-secondary">
              Use a template <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
            {TEMPLATES.map((t, i) => (
              <div key={t.id} className="group">
                <div className="overflow-hidden rounded-xl bg-white shadow-md ring-1 ring-slate-200 transition-all group-hover:-translate-y-1 group-hover:shadow-xl dark:ring-slate-700">
                  <div className="pointer-events-none aspect-[210/297] overflow-hidden" aria-hidden="true">
                    <ScaledResume data={{ ...SAMPLE_RESUME, template: t.id, accent_color: SHOWCASE_COLORS[i] }} />
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <p className="font-semibold text-slate-900 dark:text-white">{t.name}</p>
                  <span className="chip bg-slate-100 text-slate-600 max-sm:hidden dark:bg-slate-800 dark:text-slate-300">{t.tag}</span>
                </div>
                <p className="mt-0.5 text-sm text-slate-500 max-sm:hidden dark:text-slate-400">{t.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- ATS SECTION ---------------- */}
      <section id="ats" className="scroll-mt-20 bg-slate-900 py-20 text-white dark:bg-slate-900/60">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-brand-400 uppercase">ATS Checker</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">75% resumes ATS hi reject kar deta hai. Aapka nahi hoga.</h2>
            <p className="mt-4 leading-relaxed text-slate-300">
              Job description paste karo — ProResume important keywords nikaalta hai, batata hai kaunse aapke resume me missing hain, aur 9-point checklist se completeness score deta hai.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-slate-200">
              {["Keyword match % with missing skills", "Quantified achievements & action verbs check", "Contact, summary length aur skills count checks"].map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand-400" /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <div className="flex items-center gap-4">
              <div className="flex size-20 shrink-0 items-center justify-center rounded-full" style={{ background: "conic-gradient(#34d399 0 72%, rgba(255,255,255,0.12) 72% 100%)" }}>
                <span className="flex size-16 items-center justify-center rounded-full bg-slate-900 text-2xl font-extrabold">72</span>
              </div>
              <div>
                <p className="font-bold">Good match — almost there</p>
                <p className="text-sm text-slate-400">Add 4 missing keywords to cross 85</p>
              </div>
            </div>
            <p className="mt-6 text-xs font-semibold tracking-wider text-slate-400 uppercase">Matched</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {["react", "typescript", "rest apis", "node.js", "testing", "agile"].map((k) => (
                <span key={k} className="chip bg-brand-500/15 text-brand-300">
                  <CheckCircle2 className="size-3" /> {k}
                </span>
              ))}
            </div>
            <p className="mt-5 text-xs font-semibold tracking-wider text-slate-400 uppercase">Missing</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {["graphql", "aws", "ci/cd", "accessibility"].map((k) => (
                <span key={k} className="chip bg-rose-500/15 text-rose-300">
                  <FileSearch className="size-3" /> {k}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- HOW IT WORKS ---------------- */}
      <section id="how" className="scroll-mt-20 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">How it works</p>
            <h2 className="section-title mt-3">Ready in 3 simple steps</h2>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <div key={title} className="card relative p-6">
                <span className="absolute top-5 right-5 text-5xl font-extrabold text-slate-100 dark:text-slate-800">0{i + 1}</span>
                <span className="relative flex size-11 items-center justify-center rounded-xl bg-brand-600 text-white dark:bg-brand-500 dark:text-slate-950">
                  <Icon className="size-5" />
                </span>
                <h3 className="relative mt-4 text-lg font-bold">{title}</h3>
                <p className="relative mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- TESTIMONIALS ---------------- */}
      <section className="border-t border-slate-100 bg-slate-50/60 py-20 dark:border-slate-900 dark:bg-slate-900/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Loved by job seekers</p>
            <h2 className="section-title mt-3">Real people, real interviews</h2>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure key={t.name} className="card p-6">
                <div className="flex gap-0.5 text-amber-400">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} className="size-4 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">“{t.text}”</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-teal-700 text-sm font-bold text-white">{t.name[0]}</span>
                  <span>
                    <span className="block text-sm font-semibold">{t.name}</span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- CTA ---------------- */}
      <section className="px-4 py-20 sm:px-6">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-teal-800 px-6 py-14 text-center text-white shadow-2xl shadow-brand-700/30">
          <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-white/10 blur-2xl" />
          <h2 className="relative text-3xl font-extrabold tracking-tight sm:text-4xl">Your next job starts with a better resume</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-brand-50/90">Free account banao aur 15 minute me ATS-ready resume download karo.</p>
          <Link to="/app?state=register" className="btn relative mt-8 bg-white px-6 py-3 text-base text-brand-700 hover:bg-brand-50">
            Create my resume <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
};

export default Home;
