// Forgot/Reset password pages ka common layout — center me card, upar logo + theme toggle.
import Logo from "../ui/Logo";
import ThemeToggle from "../ui/ThemeToggle";

const AuthShell = ({ icon: Icon, title, subtitle, children }) => (
  <div className="relative flex min-h-screen flex-col overflow-hidden bg-slate-50 dark:bg-slate-950">
    <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[700px] max-w-[200vw] -translate-x-1/2 rounded-full bg-brand-200/50 blur-3xl dark:bg-brand-500/10" />
    <header className="relative flex items-center justify-between px-4 py-4 sm:px-8">
      <Logo />
      <ThemeToggle />
    </header>
    <main className="relative flex flex-1 items-center justify-center px-4 py-8">
      <div className="card w-full max-w-md p-6 shadow-xl sm:p-8">
        {Icon && (
          <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
            <Icon className="size-6" />
          </span>
        )}
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </main>
  </div>
);

export default AuthShell;
