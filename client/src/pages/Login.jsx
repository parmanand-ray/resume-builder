// Login / Register page — ek hi form, "state" se mode badalta hai (?state=login | register).
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import { CheckCircle2, Eye, EyeOff, Lock, Mail, User2 } from "lucide-react";
import { login } from "../app/features/authSlice";
import api, { errorMessage } from "../configs/api";
import Logo from "../components/ui/Logo";
import ThemeToggle from "../components/ui/ThemeToggle";
import { Spinner } from "../components/ui/Loader";
import { ScaledResume } from "../components/resume/ResumePreview";
import { SAMPLE_RESUME } from "../lib/constants";

const Field = ({ icon: Icon, label, id, children }) => (
  <div>
    <label htmlFor={id} className="label">
      {label}
    </label>
    <div className="relative">
      <Icon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
      {children}
    </div>
  </div>
);

const Login = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const state = searchParams.get("state") === "register" ? "register" : "login";
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const isRegister = state === "register";

  const switchMode = () => setSearchParams({ state: isRegister ? "login" : "register" }, { replace: true });

  const handleChange = (e) => setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    // Client side basic validation — server bhi validate karta hai
    if (isRegister && formData.password.length < 8) {
      return toast.error("Password kam se kam 8 characters ka rakho");
    }
    setLoading(true);
    try {
      const payload = isRegister ? formData : { email: formData.email, password: formData.password };
      const { data } = await api.post(`/api/users/${state}`, payload);
      dispatch(login(data)); // token localStorage me bhi save hota hai
      toast.success(data.message);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2 dark:bg-slate-950">
      {/* ---------- Form side ---------- */}
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <h1 className="text-3xl font-extrabold tracking-tight">{isRegister ? "Create your account" : "Welcome back"}</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {isRegister ? "Free account banao aur apna pehla ATS-ready resume shuru karo." : "Login karke apne resumes pe kaam continue karo."}
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate={false}>
            {isRegister && (
              <Field icon={User2} label="Full name" id="name">
                <input id="name" name="name" type="text" autoComplete="name" placeholder="Aarav Sharma" className="input pl-10" value={formData.name} onChange={handleChange} disabled={loading} required maxLength={60} />
              </Field>
            )}
            <Field icon={Mail} label="Email" id="email">
              <input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" className="input pl-10" value={formData.email} onChange={handleChange} disabled={loading} required />
            </Field>
            <Field icon={Lock} label="Password" id="password">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete={isRegister ? "new-password" : "current-password"}
                placeholder={isRegister ? "At least 8 characters" : "••••••••"}
                className="input pr-11 pl-10"
                value={formData.password}
                onChange={handleChange}
                disabled={loading}
                required
                minLength={isRegister ? 8 : undefined}
              />
              <button type="button" onClick={() => setShowPassword((v) => !v)} className="icon-btn absolute top-1/2 right-0.5 -translate-y-1/2" aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </Field>

            {/* Forgot password link — sirf login mode me */}
            {!isRegister && (
              <div className="-mt-1 flex justify-end">
                <Link to="/forgot-password" className="inline-flex min-h-10 items-center text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400">
                  Forgot password?
                </Link>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn btn-primary w-full py-3">
              {loading && <Spinner />}
              {loading ? (isRegister ? "Creating account..." : "Logging in...") : isRegister ? "Create account" : "Log in"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
            <button type="button" onClick={switchMode} disabled={loading} className="inline-flex min-h-10 items-center font-semibold text-brand-600 hover:underline dark:text-brand-400">
              {isRegister ? "Log in" : "Sign up free"}
            </button>
          </p>
        </div>
      </div>

      {/* ---------- Brand side (desktop only) ---------- */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-teal-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-white/10 blur-3xl" />
        <div className="relative">
          <h2 className="max-w-md text-4xl leading-tight font-extrabold tracking-tight">Build a resume that gets you hired.</h2>
          <ul className="mt-6 space-y-3 text-brand-50">
            {["6 professional, ATS-friendly templates", "Live preview with page-break markers", "Keyword checker against any job description"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <CheckCircle2 className="size-5 text-brand-200" /> {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative mx-auto mt-10 w-full max-w-sm -rotate-2 overflow-hidden rounded-xl shadow-2xl ring-1 ring-white/20">
          <div className="pointer-events-none max-h-80 overflow-hidden" aria-hidden="true">
            <ScaledResume data={{ ...SAMPLE_RESUME, template: "executive", accent_color: "#0F766E" }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
