// Dashboard — user ke saare resumes: create, import (PDF), rename, duplicate, delete, search.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import {
  Copy,
  FilePlus2,
  FileSearch,
  FileText,
  Globe,
  Lock,
  MoreVertical,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  UploadCloud,
  WifiOff,
} from "lucide-react";
import api, { errorMessage } from "../configs/api";
import Modal from "../components/ui/Modal";
import EmptyState from "../components/ui/EmptyState";
import Loader, { Spinner } from "../components/ui/Loader";
import { ScaledResume } from "../components/resume/ResumePreview";
import { PENDING_IMPORT_KEY, TEMPLATES } from "../lib/constants";
import { normalizeResume } from "../lib/resumeUtils";

const MAX_PDF_MB = 5;

// Ek resume card ka 3-dot menu
const CardMenu = ({ resume, onRename, onDuplicate, onDelete, onCopyLink }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const item = "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800";
  const run = (fn) => () => {
    setOpen(false);
    fn(resume);
  };
  return (
    <div className="relative" ref={ref}>
      <button type="button" className="icon-btn" onClick={() => setOpen((v) => !v)} aria-label={`Actions for ${resume.title}`} aria-haspopup="menu" aria-expanded={open}>
        <MoreVertical className="size-4" />
      </button>
      {open && (
        <div role="menu" className="card absolute right-0 bottom-full z-20 mb-1 w-44 p-1.5 shadow-xl">
          <button type="button" role="menuitem" className={item} onClick={run(onRename)}>
            <Pencil className="size-4" /> Rename
          </button>
          <button type="button" role="menuitem" className={item} onClick={run(onDuplicate)}>
            <Copy className="size-4" /> Duplicate
          </button>
          {resume.public && (
            <button type="button" role="menuitem" className={item} onClick={run(onCopyLink)}>
              <Globe className="size-4" /> Copy public link
            </button>
          )}
          <button type="button" role="menuitem" className={`${item} text-rose-600 dark:text-rose-400`} onClick={run(onDelete)}>
            <Trash2 className="size-4" /> Delete
          </button>
        </div>
      )}
    </div>
  );
};

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const { aiEnabled } = useSelector((state) => state.config);
  const navigate = useNavigate();

  const [allResumes, setAllResumes] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recent");

  // Modals ka state
  const [modal, setModal] = useState(null); // "create" | "upload" | "rename" | "delete"
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const closeModal = useCallback(() => {
    if (busy) return;
    setModal(null);
    setTitle("");
    setFile(null);
    setTarget(null);
  }, [busy]);

  const loadAllResumes = useCallback(async () => {
    setStatus("loading");
    try {
      const { data } = await api.get("/api/users/resumes");
      setAllResumes(data.resumes.map(normalizeResume));
      setStatus("ready");
    } catch (error) {
      setStatus("error");
      toast.error(errorMessage(error));
    }
  }, []);

  useEffect(() => {
    loadAllResumes();
  }, [loadAllResumes]);

  // ATS Checker se "Fix it in the builder" — parsed text yahan import hota hai (login ke baad bhi chalta hai)
  const [importing, setImporting] = useState(false);
  useEffect(() => {
    const raw = sessionStorage.getItem(PENDING_IMPORT_KEY);
    if (!raw) return;
    sessionStorage.removeItem(PENDING_IMPORT_KEY);
    let pending;
    try {
      pending = JSON.parse(raw);
    } catch {
      return;
    }
    if (!pending?.text) return;
    setImporting(true);
    api
      .post("/api/ai/upload-resume", { title: pending.title || "Imported resume", resumeText: pending.text })
      .then(({ data }) => {
        toast.success("Resume imported — now apply the ATS suggestions");
        navigate(`/app/builder/${data.resumeId}`, { replace: true });
      })
      .catch((error) => {
        toast.error(errorMessage(error));
        setImporting(false);
      });
  }, [navigate]);

  const createResume = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post("/api/resumes/create", { title: title.trim() });
      setBusy(false);
      closeModal();
      navigate(`/app/builder/${data.resume._id}`);
    } catch (error) {
      toast.error(errorMessage(error));
      setBusy(false);
    }
  };

  const uploadResume = async (e) => {
    e.preventDefault();
    if (!file) return toast.error("Choose a PDF file first");
    setBusy(true);
    try {
      // pdf.js heavy hai — sirf zarurat pe load (lazy import)
      const { extractTextFromPDF } = await import("../utils/pdfParser");
      const resumeText = await extractTextFromPDF(file);
      const { data } = await api.post("/api/ai/upload-resume", { title: title.trim(), resumeText });
      toast.success(data.message || "Resume imported");
      setBusy(false);
      closeModal();
      navigate(`/app/builder/${data.resumeId}`);
    } catch (error) {
      toast.error(error?.response ? errorMessage(error) : error.message || "Could not read this PDF");
      setBusy(false);
    }
  };

  const renameResume = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const newTitle = title.trim() || "Untitled Resume";
      await api.put("/api/resumes/update", { resumeId: target._id, resumeData: { title: newTitle } });
      // Bug fix: pehle map me galti se title string return ho raha tha
      setAllResumes((list) => list.map((r) => (r._id === target._id ? { ...r, title: newTitle, updatedAt: new Date().toISOString() } : r)));
      toast.success("Title updated");
      setBusy(false);
      closeModal();
    } catch (error) {
      toast.error(errorMessage(error));
      setBusy(false);
    }
  };

  const deleteResume = async () => {
    setBusy(true);
    try {
      await api.delete(`/api/resumes/delete/${target._id}`);
      setAllResumes((list) => list.filter((r) => r._id !== target._id));
      toast.success("Resume deleted");
      setBusy(false);
      closeModal();
    } catch (error) {
      toast.error(errorMessage(error));
      setBusy(false);
    }
  };

  const duplicateResume = async (resume) => {
    const t = toast.loading("Creating a copy...");
    try {
      const { data } = await api.post(`/api/resumes/duplicate/${resume._id}`);
      setAllResumes((list) => [normalizeResume(data.resume), ...list]);
      toast.success("Copy created", { id: t });
    } catch (error) {
      toast.error(errorMessage(error), { id: t });
    }
  };

  const copyLink = async (resume) => {
    const url = `${window.location.origin}/view/${resume._id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Public link copied");
    } catch {
      toast(url);
    }
  };

  // Search + sort
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = allResumes.filter((r) => !q || r.title.toLowerCase().includes(q) || r.personal_info?.full_name?.toLowerCase().includes(q));
    return [...list].sort((a, b) => (sort === "name" ? a.title.localeCompare(b.title) : new Date(b.updatedAt) - new Date(a.updatedAt)));
  }, [allResumes, query, sort]);

  const publicCount = allResumes.filter((r) => r.public).length;
  const firstName = user?.name?.split(" ")[0] || "there";

  if (importing) return <Loader label="Importing your resume into the builder..." />;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Hi {firstName} 👋</h1>
          <p className="mt-1 text-slate-500 dark:text-slate-400">Manage your resumes or start a new one.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-secondary flex-1 sm:flex-none" onClick={() => navigate("/ats-checker")}>
            <FileSearch className="size-4" /> ATS checker
          </button>
          <button type="button" className="btn btn-secondary flex-1 sm:flex-none" onClick={() => setModal("upload")}>
            <UploadCloud className="size-4" /> Import PDF
          </button>
          <button type="button" className="btn btn-primary flex-1 sm:flex-none" onClick={() => setModal("create")}>
            <FilePlus2 className="size-4" /> New resume
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-8 grid grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: "Resumes", value: allResumes.length },
          { label: "Public", value: publicCount },
          { label: "Templates", value: TEMPLATES.length },
        ].map((s) => (
          <div key={s.label} className="card px-4 py-3.5 sm:px-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{s.label}</p>
            <p className="mt-0.5 text-2xl font-extrabold">{status === "loading" ? "–" : s.value}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-bold">My resumes</h2>
        <div className="flex gap-2">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search resumes" className="input pl-9" aria-label="Search resumes" />
          </div>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="input w-auto" aria-label="Sort resumes">
            <option value="recent">Recent</option>
            <option value="name">Name</option>
          </select>
        </div>
      </div>

      {/* Content states */}
      <div className="mt-5">
        {status === "loading" && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="card overflow-hidden">
                <div className="aspect-[4/5] animate-pulse bg-slate-100 dark:bg-slate-800" />
                <div className="space-y-2 p-3">
                  <div className="h-3 w-3/4 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                  <div className="h-2.5 w-1/2 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                </div>
              </div>
            ))}
          </div>
        )}

        {status === "error" && (
          <EmptyState
            icon={WifiOff}
            title="Couldn't load your resumes"
            text="We couldn't reach the server. Check your connection and try again."
            action={
              <button type="button" className="btn btn-secondary" onClick={loadAllResumes}>
                <RefreshCw className="size-4" /> Retry
              </button>
            }
          />
        )}

        {status === "ready" && allResumes.length === 0 && (
          <EmptyState
            icon={FileText}
            title="No resumes yet"
            text="Create a new resume or import an existing PDF — ready in 15 minutes."
            action={
              <button type="button" className="btn btn-primary" onClick={() => setModal("create")}>
                <FilePlus2 className="size-4" /> Create your first resume
              </button>
            }
          />
        )}

        {status === "ready" && allResumes.length > 0 && visible.length === 0 && <EmptyState icon={Search} title="No matches" text={`No resumes match "${query}".`} />}

        {status === "ready" && visible.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {/* Naya resume card */}
            <button
              type="button"
              onClick={() => setModal("create")}
              className="group flex aspect-[4/5] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-300 text-slate-500 transition-colors hover:border-brand-500 hover:bg-brand-50/50 hover:text-brand-700 max-sm:hidden dark:border-slate-700 dark:text-slate-400 dark:hover:border-brand-400 dark:hover:bg-brand-500/5 dark:hover:text-brand-300"
            >
              <span className="flex size-12 items-center justify-center rounded-2xl bg-slate-100 transition-colors group-hover:bg-brand-600 group-hover:text-white dark:bg-slate-800">
                <FilePlus2 className="size-6" />
              </span>
              <span className="text-sm font-semibold">New resume</span>
            </button>

            {visible.map((resume) => {
              const tpl = TEMPLATES.find((t) => t.id === resume.template);
              return (
                <div key={resume._id} className="card group flex flex-col transition-all hover:-translate-y-0.5 hover:shadow-lg">
                  <button type="button" onClick={() => navigate(`/app/builder/${resume._id}`)} className="relative block overflow-hidden rounded-t-2xl bg-slate-100 dark:bg-slate-800" aria-label={`Open ${resume.title}`}>
                    <div className="pointer-events-none aspect-[4/5] overflow-hidden p-3 pb-0" aria-hidden="true">
                      <div className="overflow-hidden rounded-t-md shadow-sm ring-1 ring-black/5">
                        <ScaledResume data={resume} />
                      </div>
                    </div>
                    <span className={`chip absolute top-2 left-2 ${resume.public ? "bg-brand-600 text-white" : "bg-white/90 text-slate-600 dark:bg-slate-900/90 dark:text-slate-300"}`}>
                      {resume.public ? <Globe className="size-3" /> : <Lock className="size-3" />}
                      {resume.public ? "Public" : "Private"}
                    </span>
                  </button>
                  <div className="flex items-start justify-between gap-1 p-3">
                    <button type="button" onClick={() => navigate(`/app/builder/${resume._id}`)} className="min-h-10 min-w-0 text-left">
                      <p className="truncate text-sm font-semibold" title={resume.title}>
                        {resume.title}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {tpl?.name || "Classic"} · {new Date(resume.updatedAt).toLocaleDateString(undefined, { day: "numeric", month: "short" })}
                      </p>
                    </button>
                    <CardMenu
                      resume={resume}
                      onRename={(r) => {
                        setTarget(r);
                        setTitle(r.title);
                        setModal("rename");
                      }}
                      onDuplicate={duplicateResume}
                      onCopyLink={copyLink}
                      onDelete={(r) => {
                        setTarget(r);
                        setModal("delete");
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ---------- Modals ---------- */}
      <Modal open={modal === "create"} onClose={closeModal} title="Create a new resume" description="Give it a name — like the company or role. You can change it later.">
        <form onSubmit={createResume} className="space-y-4">
          <div>
            <label htmlFor="new-title" className="label">
              Resume title
            </label>
            <input id="new-title" className="input" placeholder="e.g. Frontend Developer – Razorpay" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} required />
          </div>
          <button type="submit" disabled={busy} className="btn btn-primary w-full">
            {busy && <Spinner />} Create resume
          </button>
        </form>
      </Modal>

      <Modal open={modal === "upload"} onClose={closeModal} title="Import an existing resume" description={aiEnabled ? "AI will extract the details from your PDF and build the resume for you." : "AI is not configured — we'll do a basic import (name, contact, skills, summary). You can fill in the rest."}>
        <form onSubmit={uploadResume} className="space-y-4">
          <div>
            <label htmlFor="upload-title" className="label">
              Resume title
            </label>
            <input id="upload-title" className="input" placeholder="e.g. My imported resume" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} required />
          </div>
          <label
            htmlFor="resume-input"
            className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors ${file ? "border-brand-500 bg-brand-50/60 dark:bg-brand-500/10" : "border-slate-300 hover:border-brand-500 dark:border-slate-700"}`}
          >
            <UploadCloud className={`size-9 ${file ? "text-brand-600" : "text-slate-400"}`} />
            {file ? (
              <span className="text-sm font-semibold break-all text-brand-700 dark:text-brand-300">{file.name}</span>
            ) : (
              <>
                <span className="text-sm font-semibold">Click to choose a PDF</span>
                <span className="text-xs text-slate-500">PDF only · max {MAX_PDF_MB}MB · text-based (not scanned)</span>
              </>
            )}
          </label>
          <input
            type="file"
            accept="application/pdf,.pdf"
            id="resume-input"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) return toast.error("Only PDF files are supported");
              if (f.size > MAX_PDF_MB * 1024 * 1024) return toast.error(`File must be smaller than ${MAX_PDF_MB}MB`);
              setFile(f);
            }}
          />
          <button type="submit" disabled={busy || !file} className="btn btn-primary w-full">
            {busy && <Spinner />} {busy ? "Importing..." : "Import resume"}
          </button>
        </form>
      </Modal>

      <Modal open={modal === "rename"} onClose={closeModal} title="Rename resume">
        <form onSubmit={renameResume} className="space-y-4">
          <input className="input" aria-label="Resume title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} required />
          <button type="submit" disabled={busy} className="btn btn-primary w-full">
            {busy && <Spinner />} Save
          </button>
        </form>
      </Modal>

      <Modal open={modal === "delete"} onClose={closeModal} title="Delete this resume?" description={`"${target?.title}" will be permanently deleted. This can't be undone.`}>
        <div className="flex gap-2">
          <button type="button" className="btn btn-secondary flex-1" onClick={closeModal} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger flex-1" onClick={deleteResume} disabled={busy}>
            {busy && <Spinner />} Delete
          </button>
        </div>
      </Modal>
    </main>
  );
};

export default Dashboard;
