// Logged-in app ka top navbar — logo, theme toggle, user menu.
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, LayoutDashboard, LogOut } from "lucide-react";
import { logout } from "../../app/features/authSlice";
import Logo from "../ui/Logo";
import ThemeToggle from "../ui/ThemeToggle";
import { initials } from "../../lib/resumeUtils";

const AppNavbar = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  // Menu ke bahar click karne pe band
  useEffect(() => {
    const onDown = (e) => menuRef.current && !menuRef.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const logoutUser = () => {
    dispatch(logout());
    navigate("/");
  };

  return (
    <header className="no-print sticky top-0 z-40 [@media(max-height:500px)]:static border-b border-slate-200/80 bg-white/80 backdrop-blur-lg dark:border-slate-800 dark:bg-slate-950/80">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Logo to="/app" />
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="flex min-h-10 items-center gap-2 rounded-full border border-slate-200 py-1 pr-2 pl-1.5 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
              aria-haspopup="menu"
              aria-expanded={open}
            >
              <span className="flex size-7 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-teal-700 text-xs font-bold text-white">
                {initials(user?.name)}
              </span>
              <span className="max-w-28 truncate text-sm font-medium max-sm:hidden">{user?.name}</span>
              <ChevronDown className="size-4 text-slate-400" />
            </button>
            {open && (
              <div role="menu" className="card absolute right-0 mt-2 w-56 overflow-hidden p-1.5 shadow-xl">
                <div className="px-3 py-2">
                  <p className="truncate text-sm font-semibold">{user?.name}</p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
                </div>
                <hr className="my-1 border-slate-100 dark:border-slate-800" />
                <Link to="/app" role="menuitem" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800">
                  <LayoutDashboard className="size-4" /> Dashboard
                </Link>
                <button type="button" role="menuitem" onClick={logoutUser} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10">
                  <LogOut className="size-4" /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default AppNavbar;
