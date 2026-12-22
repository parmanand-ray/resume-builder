// Landing / public pages ka navbar — desktop links + mobile menu.
import { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Menu, X } from "lucide-react";
import Logo from "../ui/Logo";
import ThemeToggle from "../ui/ThemeToggle";

const LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/#templates", label: "Templates" },
  { href: "/ats-checker", label: "ATS Checker" },
  { href: "/#how", label: "How it works" },
];

const PublicNavbar = () => {
  const { user } = useSelector((s) => s.auth);
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/60 bg-white/75 backdrop-blur-lg dark:border-slate-800/80 dark:bg-slate-950/75">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <ul className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              {/* Hash links <a> se (landing ke sections), routes <Link> se */}
              {l.href.startsWith("/#") ? (
                <a href={l.href} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white">
                  {l.label}
                </a>
              ) : (
                <Link to={l.href} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white">
                  {l.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          {user ? (
            <Link to="/app" className="btn btn-primary max-sm:px-3">
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/app?state=login" className="btn btn-ghost hidden sm:inline-flex">
                Log in
              </Link>
              <Link to="/app?state=register" className="btn btn-primary max-sm:px-3">
                Get started
              </Link>
            </>
          )}
          <button type="button" className="icon-btn lg:hidden" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu" aria-expanded={open}>
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>
      {open && (
        <div className="border-t border-slate-200 px-4 py-3 lg:hidden dark:border-slate-800">
          {LINKS.map((l) => (
            <Link key={l.href} to={l.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800">
              {l.label}
            </Link>
          ))}
          {!user && (
            <Link to="/app?state=login" className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800">
              Log in
            </Link>
          )}
        </div>
      )}
    </header>
  );
};

export default PublicNavbar;
