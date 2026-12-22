// Website footer — brand, links aur developer credit.
import { Link } from "react-router-dom";
import { FaGithub, FaLinkedin } from "react-icons/fa6";
import Logo from "../ui/Logo";

const SiteFooter = () => (
  <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr]">
      <div>
        <Logo />
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          Build ATS-friendly resumes with live preview, modern templates and a built-in keyword checker. Free forever for job seekers.
        </p>
      </div>
      <div>
        <p className="text-sm font-semibold text-slate-900 dark:text-white">Product</p>
        <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
          <li><a href="/#features" className="inline-flex min-h-10 items-center hover:text-brand-600 lg:min-h-8">Features</a></li>
          <li><a href="/#templates" className="inline-flex min-h-10 items-center hover:text-brand-600 lg:min-h-8">Templates</a></li>
          <li><Link to="/ats-checker" className="inline-flex min-h-10 items-center hover:text-brand-600 lg:min-h-8">ATS checker</Link></li>
          <li><Link to="/app" className="inline-flex min-h-10 items-center hover:text-brand-600 lg:min-h-8">Dashboard</Link></li>
        </ul>
      </div>
      <div>
        <p className="text-sm font-semibold text-slate-900 dark:text-white">Developer</p>
        <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
          <li><Link to="/about-developer" className="inline-flex min-h-10 items-center hover:text-brand-600 lg:min-h-8">About the developer</Link></li>
          <li><a href="https://parmanand-ray.vercel.app/" target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center hover:text-brand-600 lg:min-h-8">Portfolio</a></li>
        </ul>
        <div className="mt-4 flex gap-2">
          <a href="https://github.com/parmanand-ray" target="_blank" rel="noreferrer" className="icon-btn" aria-label="GitHub"><FaGithub className="size-4" /></a>
          <a href="https://linkedin.com/in/parmanand-ray" target="_blank" rel="noreferrer" className="icon-btn" aria-label="LinkedIn"><FaLinkedin className="size-4" /></a>
        </div>
      </div>
    </div>
    <div className="border-t border-slate-200 py-5 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-500">
      © {new Date().getFullYear()} ProResume AI · Made with ♥ by Parmanand Ray
    </div>
  </footer>
);

export default SiteFooter;
