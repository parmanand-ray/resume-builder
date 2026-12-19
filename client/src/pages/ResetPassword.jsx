// Reset password page (/reset-password/:token) — pehle token check, phir naya password set.
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Eye, EyeOff, LinkIcon, Lock, ShieldCheck } from "lucide-react";
import api, { errorMessage } from "../configs/api";
import AuthShell from "../components/auth/AuthShell";
import Loader, { Spinner } from "../components/ui/Loader";

const MIN = 8;

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("checking"); // checking | valid | invalid
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  // Page khulte hi token valid hai ya nahi
  useEffect(() => {
    let alive = true;
    api
      .get(`/api/users/reset-password/${token}`)
      .then(() => alive && setStatus("valid"))
      .catch(() => alive && setStatus("invalid"));
    return () => {
      alive = false;
    };
  }, [token]);

  const mismatch = confirm.length > 0 && confirm !== password;
  const tooShort = password.length > 0 && password.length < MIN;

  const submit = async (e) => {
    e.preventDefault();
    if (password.length < MIN) return toast.error(`Password kam se kam ${MIN} characters ka rakho`);
    if (password !== confirm) return toast.error("Dono passwords match nahi kar rahe");
    setLoading(true);
    try {
      const { data } = await api.post(`/api/users/reset-password/${token}`, { password });
      toast.success(data.message);
      navigate("/app?state=login", { replace: true });
    } catch (error) {
      if (error?.response?.data?.code === "INVALID_TOKEN") setStatus("invalid");
      else toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  if (status === "checking") return <Loader label="Checking reset link..." />;

  if (status === "invalid") {
    return (
      <AuthShell icon={LinkIcon} title="Link invalid or expired" subtitle="Ye reset link galat hai, expire ho gaya (30 min) ya pehle hi use ho chuka hai.">
        <Link to="/forgot-password" className="btn btn-primary w-full py-3">
          Request a new link
        </Link>
        <Link to="/app?state=login" className="btn btn-ghost mt-2 w-full">
          Back to login
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell icon={ShieldCheck} title="Set a new password" subtitle={`Kam se kam ${MIN} characters ka strong password chuno.`}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="rp-pass" className="label">
            New password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
            <input id="rp-pass" type={show ? "text" : "password"} autoComplete="new-password" required minLength={MIN} className="input pr-11 pl-10" value={password} onChange={(e) => setPassword(e.target.value)} disabled={loading} aria-invalid={tooShort} />
            <button type="button" onClick={() => setShow((v) => !v)} className="icon-btn absolute top-1/2 right-0.5 -translate-y-1/2" aria-label={show ? "Hide password" : "Show password"}>
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {tooShort && <p className="mt-1 text-xs text-amber-600">Abhi {password.length}/{MIN} characters</p>}
        </div>
        <div>
          <label htmlFor="rp-confirm" className="label">
            Confirm password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
            <input id="rp-confirm" type={show ? "text" : "password"} autoComplete="new-password" required className="input pl-10" value={confirm} onChange={(e) => setConfirm(e.target.value)} disabled={loading} aria-invalid={mismatch} />
          </div>
          {mismatch && <p className="mt-1 text-xs text-rose-600">Passwords match nahi kar rahe</p>}
        </div>
        <button type="submit" disabled={loading || mismatch || tooShort} className="btn btn-primary w-full py-3">
          {loading && <Spinner />} {loading ? "Saving..." : "Reset password"}
        </button>
      </form>
    </AuthShell>
  );
};

export default ResetPassword;
