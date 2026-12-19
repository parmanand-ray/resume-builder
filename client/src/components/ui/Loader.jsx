// Loading indicators — full page aur inline spinner.
import { LogoMark } from "./Logo";

export const Spinner = ({ className = "size-4" }) => (
  <span className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} role="status" aria-label="Loading" />
);

const Loader = ({ label = "Loading..." }) => (
  <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
    <div className="animate-pulse">
      <LogoMark className="size-12" />
    </div>
    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
  </div>
);

export default Loader;
