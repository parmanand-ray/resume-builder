// ProResume AI ka logo — gradient icon + wordmark.
import { Link } from "react-router-dom";

export const LogoMark = ({ className = "size-9" }) => (
  <span className={`relative inline-flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-teal-700 shadow-md shadow-brand-600/25 ${className}`}>
    <svg viewBox="0 0 24 24" className="size-[55%]" fill="none" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" fill="white" />
      <path d="M14 2v6h6" stroke="#a7f3d0" strokeWidth="1.6" />
      <path d="M8 13h8M8 17h5" stroke="#059669" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
    {/* AI sparkle */}
    <span className="absolute -top-1 -right-1 size-2.5 rounded-full bg-amber-300 ring-2 ring-white dark:ring-slate-950" />
  </span>
);

const Logo = ({ to = "/", compact = false }) => (
  <Link to={to} className="flex min-h-10 min-w-10 items-center gap-2.5" aria-label="ProResume AI home">
    <LogoMark />
    {!compact && (
      <span className="leading-none">
        <span className="block text-[17px] font-extrabold tracking-tight text-slate-900 dark:text-white">
          ProResume<span className="text-brand-600 dark:text-brand-400"> AI</span>
        </span>
        <span className="mt-0.5 block text-[10px] font-semibold tracking-[0.18em] text-slate-500 uppercase max-[380px]:hidden dark:text-slate-400">ATS Resume Builder</span>
      </span>
    )}
  </Link>
);

export default Logo;
