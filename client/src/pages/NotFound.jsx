// 404 page — galat URL pe.
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { LogoMark } from "../components/ui/Logo";

const NotFound = () => (
  <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
    <LogoMark className="size-12" />
    <p className="mt-6 text-7xl font-extrabold tracking-tight text-slate-200 dark:text-slate-800">404</p>
    <h1 className="mt-2 text-2xl font-bold">Page not found</h1>
    <p className="mt-2 max-w-sm text-slate-500 dark:text-slate-400">Ye page exist nahi karta ya move ho gaya hai.</p>
    <Link to="/" className="btn btn-primary mt-6">
      <ArrowLeft className="size-4" /> Back to home
    </Link>
  </div>
);

export default NotFound;
