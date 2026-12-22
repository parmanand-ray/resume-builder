// Forgot password page — email daalo, reset link email pe aayega.
// Server hamesha same message deta hai, isliye yahan bhi success state same dikhti hai.
import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, KeyRound, Mail, MailCheck } from "lucide-react";
import api, { errorMessage } from "../configs/api";
import AuthShell from "../components/auth/AuthShell";
import { Spinner } from "../components/ui/Loader";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sentMessage, setSentMessage] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/api/users/forgot-password", { email: email.trim() });
      setSentMessage(data.message);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  if (sentMessage) {
    return (
      <AuthShell icon={MailCheck} title="Check your email" subtitle={sentMessage}>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          The link is valid for 30 minutes. If you don't see the email, check your spam folder or try again.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <button type="button" className="btn btn-secondary flex-1" onClick={() => setSentMessage("")}>
            Try another email
          </button>
          <Link to="/app?state=login" className="btn btn-primary flex-1">
            Back to login
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell icon={KeyRound} title="Forgot your password?" subtitle="Enter your account email and we'll send you a link to reset your password.">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="fp-email" className="label">
            Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
            <input id="fp-email" type="email" autoComplete="email" required className="input pl-10" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading} />
          </div>
        </div>
        <button type="submit" disabled={loading} className="btn btn-primary w-full py-3">
          {loading && <Spinner />} {loading ? "Sending..." : "Send reset link"}
        </button>
      </form>
      <Link to="/app?state=login" className="mt-5 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-600 dark:text-slate-300">
        <ArrowLeft className="size-4" /> Back to login
      </Link>
    </AuthShell>
  );
};

export default ForgotPassword;
