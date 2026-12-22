// Public resume view (/view/:id) — bina login, sirf public resumes. Download + "apna banao" CTA.
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Download, FileQuestion } from "lucide-react";
import api from "../configs/api";
import Loader from "../components/ui/Loader";
import Logo from "../components/ui/Logo";
import ThemeToggle from "../components/ui/ThemeToggle";
import { PrintResume, ScaledResume } from "../components/resume/ResumePreview";
import { normalizeResume } from "../lib/resumeUtils";

const Preview = () => {
  const { resumeId } = useParams();
  const [resumeData, setResumeData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    api
      .get(`/api/resumes/public/${resumeId}`)
      .then(({ data }) => alive && setResumeData(normalizeResume(data.resume)))
      .catch(() => alive && setResumeData(null))
      .finally(() => alive && setIsLoading(false));
    return () => {
      alive = false;
    };
  }, [resumeId]);

  useEffect(() => {
    if (resumeData) document.title = `${resumeData.personal_info.full_name || resumeData.title} · Resume`;
  }, [resumeData]);

  if (isLoading) return <Loader label="Loading resume..." />;

  if (!resumeData) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
          <FileQuestion className="size-7" />
        </span>
        <h1 className="mt-5 text-2xl font-bold">Resume not found</h1>
        <p className="mt-2 max-w-sm text-slate-500 dark:text-slate-400">This resume is private or has been deleted.</p>
        <Link to="/" className="btn btn-primary mt-6">
          <ArrowLeft className="size-4" /> Go to home page
        </Link>
      </div>
    );
  }

  const name = resumeData.personal_info.full_name || resumeData.title;

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950">
      <PrintResume data={resumeData} />
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-2 px-4">
          <Logo compact />
          <p className="min-w-0 flex-1 truncate text-center text-sm font-semibold">{name}</p>
          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <button type="button" onClick={() => window.print()} className="btn btn-primary px-3">
              <Download className="size-4" /> <span className="max-sm:hidden">Download</span>
            </button>
          </div>
        </div>
      </header>
      <main className="no-print mx-auto max-w-[850px] px-2 py-6 sm:px-6 sm:py-10">
        <div className="overflow-hidden rounded shadow-xl ring-1 ring-black/5">
          <ScaledResume data={resumeData} />
        </div>
        <div className="card mt-8 flex flex-col items-center justify-between gap-4 p-5 text-center sm:flex-row sm:text-left">
          <div>
            <p className="font-bold">Want a resume like this?</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">Build an ATS-friendly resume for free with ProResume AI.</p>
          </div>
          <Link to="/app?state=register" className="btn btn-primary">
            Create yours free
          </Link>
        </div>
      </main>
    </div>
  );
};

export default Preview;
