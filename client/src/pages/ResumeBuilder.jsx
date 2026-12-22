// Resume Builder — left me editor (Content / Design / ATS tabs), right me live A4 preview.
// Mobile pe Edit aur Preview ek toggle se switch hote hain. Changes auto-save hote hain.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Briefcase,
  Check,
  ChevronLeft,
  ChevronRight,
  CloudOff,
  Download,
  Eye,
  FileText,
  FolderGit2,
  Gauge,
  GraduationCap,
  Globe,
  Lock,
  Palette,
  PenLine,
  Share2,
  Sparkles,
  Award,
  User,
} from "lucide-react";
import api, { errorMessage } from "../configs/api";
import Loader, { Spinner } from "../components/ui/Loader";
import EmptyState from "../components/ui/EmptyState";
import { PrintResume, ScaledResume } from "../components/resume/ResumePreview";
import PersonalInfoForm from "../components/builder/PersonalInfoForm";
import SummaryForm from "../components/builder/SummaryForm";
import ExperienceForm from "../components/builder/ExperienceForm";
import EducationForm from "../components/builder/EducationForm";
import ProjectForm from "../components/builder/ProjectForm";
import SkillsForm from "../components/builder/SkillsForm";
import CertificationsForm from "../components/builder/CertificationsForm";
import DesignPanel from "../components/builder/DesignPanel";
import AtsPanel from "../components/builder/AtsPanel";
import PageFitMeter from "../components/builder/PageFitMeter";
import { analyzeResume, scoreTone } from "../lib/ats";
import { normalizeResume } from "../lib/resumeUtils";

const SECTIONS = [
  { id: "personal", name: "Personal", icon: User },
  { id: "summary", name: "Summary", icon: FileText },
  { id: "experience", name: "Experience", icon: Briefcase },
  { id: "education", name: "Education", icon: GraduationCap },
  { id: "projects", name: "Projects", icon: FolderGit2 },
  { id: "certifications", name: "Certifications", icon: Award },
  { id: "skills", name: "Skills", icon: Sparkles },
];

const TABS = [
  { id: "content", name: "Content", icon: PenLine },
  { id: "design", name: "Design", icon: Palette },
  { id: "ats", name: "ATS Check", short: "ATS", icon: Gauge },
];

const AUTOSAVE_MS = 1500;

// Server ko bhejne layak data (File object aur server-managed fields hata ke)
const toPayload = (r) => {
  const { _id, userId, createdAt, updatedAt, __v, ...rest } = r;
  const personal_info = { ...rest.personal_info };
  if (personal_info.image && typeof personal_info.image !== "string") delete personal_info.image;
  return { ...rest, personal_info };
};

const ResumeBuilder = () => {
  const { resumeId } = useParams();
  const { imageUploadEnabled } = useSelector((s) => s.config);

  const [resume, setResume] = useState(null);
  const [loadState, setLoadState] = useState("loading"); // loading | ready | notfound | error
  const [saveState, setSaveState] = useState("saved"); // saved | dirty | saving | error
  const [tab, setTab] = useState("content");
  const [sectionIndex, setSectionIndex] = useState(0);
  const [mobileView, setMobileView] = useState("edit"); // edit | preview (sirf < lg)
  const [pageFit, setPageFit] = useState(null); // one-page auto-fit ki report (live preview se)
  const [removeBackground, setRemoveBackground] = useState(false);
  const [jobDescription, setJobDescription] = useState("");

  const lastSaved = useRef(""); // aakhri save hua JSON — dirty check ke liye
  const saving = useRef(false);

  // ---------- Load ----------
  const load = useCallback(async () => {
    setLoadState("loading");
    try {
      const { data } = await api.get(`/api/resumes/get/${resumeId}`);
      const r = normalizeResume(data.resume);
      lastSaved.current = JSON.stringify(toPayload(r));
      setResume(r);
      setLoadState("ready");
    } catch (error) {
      const s = error?.response?.status;
      setLoadState(s === 404 || s === 400 ? "notfound" : "error");
    }
  }, [resumeId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (resume?.title) document.title = `${resume.title} · ProResume AI`;
    return () => {
      document.title = "ProResume AI – ATS Resume Builder";
    };
  }, [resume?.title]);

  // Partial update helper — forms isse state badalte hain
  const patch = useCallback((changes) => setResume((prev) => ({ ...prev, ...changes })), []);

  const hasNewImage = resume && resume.personal_info.image && typeof resume.personal_info.image !== "string";

  // ---------- Save ----------
  const save = useCallback(
    async ({ silent = true } = {}) => {
      if (!resume || saving.current) return;
      const payload = toPayload(resume);
      const json = JSON.stringify(payload);
      const withImage = hasNewImage && imageUploadEnabled;
      if (json === lastSaved.current && !withImage) {
        setSaveState("saved");
        return;
      }
      saving.current = true;
      setSaveState("saving");
      try {
        let body = { resumeId, resumeData: payload };
        // Nayi photo ho to multipart form-data bhejo
        if (withImage) {
          body = new FormData();
          body.append("resumeId", resumeId);
          body.append("resumeData", json);
          body.append("image", resume.personal_info.image);
          if (removeBackground) body.append("removeBackground", "yes");
        }
        const { data } = await api.put("/api/resumes/update", body);
        const saved = normalizeResume(data.resume);
        lastSaved.current = JSON.stringify(toPayload(saved));
        if (withImage) {
          // Server se aaya image URL state me lagao
          setResume((prev) => ({ ...prev, personal_info: { ...prev.personal_info, image: saved.personal_info.image } }));
        }
        setSaveState("saved");
        if (!silent) toast.success("Saved");
      } catch (error) {
        setSaveState("error");
        toast.error(errorMessage(error, "Couldn't save your changes"), { id: "save-error" });
      } finally {
        saving.current = false;
      }
    },
    [resume, resumeId, hasNewImage, imageUploadEnabled, removeBackground],
  );

  // Auto-save: har change ke 1.5s baad
  useEffect(() => {
    if (!resume || loadState !== "ready") return;
    const dirty = JSON.stringify(toPayload(resume)) !== lastSaved.current || (hasNewImage && imageUploadEnabled);
    if (!dirty) return;
    setSaveState((s) => (s === "saving" ? s : "dirty"));
    const t = setTimeout(() => save(), AUTOSAVE_MS);
    return () => clearTimeout(t);
  }, [resume, loadState, save, hasNewImage, imageUploadEnabled]);

  // Pending changes kabhi lost na hon: page chhodte waqt (SPA navigation ya tab band) turant flush
  const latest = useRef(null);
  latest.current = resume;
  useEffect(() => {
    const flush = (keepalive) => {
      const r = latest.current;
      if (!r) return;
      const json = JSON.stringify(toPayload(r));
      if (json === lastSaved.current) return;
      lastSaved.current = json;
      const token = localStorage.getItem("token");
      // keepalive fetch tab band hone ke baad bhi request poori karta hai
      fetch(`${api.defaults.baseURL || ""}/api/resumes/update`, {
        method: "PUT",
        keepalive: keepalive,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ resumeId, resumeData: JSON.parse(json) }),
      }).catch(() => {});
    };
    const onPageHide = () => flush(true);
    const onVisibility = () => document.visibilityState === "hidden" && flush(true);
    window.addEventListener("pagehide", onPageHide);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      document.removeEventListener("visibilitychange", onVisibility);
      flush(false); // component unmount (e.g. Back to dashboard)
    };
  }, [resumeId]);

  // Unsaved changes ke saath tab band karne pe warning
  useEffect(() => {
    const onBeforeUnload = (e) => {
      if (saveState === "dirty" || saveState === "saving" || saveState === "error") {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [saveState]);

  // Ctrl/Cmd + S se turant save
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        save({ silent: false });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [save]);

  // ---------- Actions ----------
  const publicUrl = `${window.location.origin}/view/${resumeId}`;

  const togglePublic = async () => {
    const next = !resume.public;
    try {
      await api.put("/api/resumes/update", { resumeId, resumeData: { public: next } });
      patch({ public: next });
      // Isse lastSaved bhi update karo taaki autosave dobara na chale
      lastSaved.current = JSON.stringify(toPayload({ ...resume, public: next }));
      toast.success(next ? "Your resume is now public — you can share the link" : "Your resume is now private");
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const share = async () => {
    if (!resume.public) return toast("Make the resume public first so the link works", { icon: "🔒" });
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: resume.title, url: publicUrl });
        return;
      } catch {
        /* user ne cancel kiya */
      }
    }
    try {
      await navigator.clipboard.writeText(publicUrl);
      toast.success("Public link copied");
    } catch {
      toast(publicUrl, { duration: 6000 });
    }
  };

  // Print dialog se text-based PDF (ATS isse padh sakta hai). File ka naam document.title se banta hai.
  const download = async () => {
    await save();
    const name = (resume.personal_info.full_name || resume.title || "Resume").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "_");
    const prevTitle = document.title;
    document.title = `${name}_Resume`;
    toast("Choose “Save as PDF” in the print dialog", { icon: "📄", id: "pdf-hint" });
    setTimeout(() => {
      window.print();
      document.title = prevTitle;
    }, 300);
  };

  const ats = useMemo(() => (resume ? analyzeResume(resume, jobDescription) : null), [resume, jobDescription]);

  // ---------- Render states ----------
  if (loadState === "loading") return <Loader label="Loading your resume..." />;
  if (loadState === "notfound" || loadState === "error") {
    return (
      <main className="mx-auto max-w-lg px-4 py-16">
        <EmptyState
          icon={loadState === "error" ? CloudOff : FileText}
          title={loadState === "error" ? "Couldn't load this resume" : "Resume not found"}
          text={loadState === "error" ? "We couldn't reach the server." : "This resume was deleted or doesn't belong to you."}
          action={
            <div className="flex gap-2">
              {loadState === "error" && (
                <button type="button" className="btn btn-secondary" onClick={load}>
                  Retry
                </button>
              )}
              <Link to="/app" className="btn btn-primary">
                Back to dashboard
              </Link>
            </div>
          }
        />
      </main>
    );
  }

  const section = SECTIONS[sectionIndex];
  const tone = scoreTone(ats.score);

  const saveBadge = {
    saved: { icon: <Check className="size-3.5" />, text: "Saved", cls: "text-brand-700 dark:text-brand-400" },
    dirty: { icon: <span className="size-1.5 rounded-full bg-amber-500" />, text: "Unsaved", cls: "text-amber-700 dark:text-amber-400" },
    saving: { icon: <Spinner className="size-3" />, text: "Saving…", cls: "text-slate-500" },
    error: { icon: <CloudOff className="size-3.5" />, text: "Not saved", cls: "text-rose-600" },
  }[saveState];

  return (
    <div className="pb-24 lg:pb-10">
      <PrintResume data={resume} onFit={setPageFit} />

      {/* ---------- Top toolbar ---------- */}
      {/* Landscape phones (kam height) pe toolbar sticky nahi, taaki form ke liye jagah bache */}
      <div className="no-print sticky top-16 z-30 [@media(max-height:500px)]:static border-b border-slate-200/80 bg-white/90 backdrop-blur-lg dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2 sm:px-6">
          <Link to="/app" className="icon-btn" aria-label="Back to dashboard" title="Back to dashboard">
            <ArrowLeft className="size-5" />
          </Link>
          <div className="min-w-0 flex-1">
            <input
              value={resume.title}
              onChange={(e) => patch({ title: e.target.value })}
              onBlur={(e) => !e.target.value.trim() && patch({ title: "Untitled Resume" })}
              maxLength={100}
              aria-label="Resume title"
              className="min-h-10 w-full min-w-0 truncate rounded-lg border border-transparent bg-transparent px-2 py-1.5 text-base font-bold outline-none hover:border-slate-200 focus:border-brand-500 dark:hover:border-slate-700"
            />
            <p className={`flex items-center gap-1.5 px-2 text-xs font-medium ${saveBadge.cls}`} aria-live="polite">
              {saveBadge.icon} {saveBadge.text}
              {saveState === "error" && (
                <button type="button" onClick={() => save({ silent: false })} className="ml-1 underline">
                  Retry
                </button>
              )}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={togglePublic}
              className={`btn btn-secondary px-3 ${resume.public ? "!border-brand-300 !text-brand-700 dark:!border-brand-500/40 dark:!text-brand-300" : ""}`}
              aria-pressed={resume.public}
              title={resume.public ? "Public — anyone with the link can view" : "Private — only you can view"}
            >
              {resume.public ? <Globe className="size-4" /> : <Lock className="size-4" />}
              <span className="max-sm:hidden">{resume.public ? "Public" : "Private"}</span>
            </button>
            <button type="button" onClick={share} className="btn btn-secondary px-3" title="Share link">
              <Share2 className="size-4" />
              <span className="max-md:hidden">Share</span>
            </button>
            <button type="button" onClick={download} className="btn btn-primary px-3 sm:px-4">
              <Download className="size-4" />
              <span className="max-sm:hidden">Download PDF</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1600px] gap-6 px-3 pt-5 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] xl:gap-8">
        {/* ---------- Editor ---------- */}
        <section className={`min-w-0 ${mobileView === "preview" ? "max-lg:hidden" : ""}`} aria-label="Resume editor">
          {/* Tabs */}
          <div role="tablist" aria-label="Editor tabs" className="grid grid-cols-3 gap-1 rounded-2xl bg-slate-200/60 p-1 dark:bg-slate-900">
            {TABS.map(({ id, name, short, icon: Icon }) => (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-2 text-sm font-semibold transition-colors ${tab === id ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white" : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"}`}
              >
                <Icon className="size-4 shrink-0" />
                {/* Chhoti screen pe chhota label */}
                <span className="truncate sm:hidden">{short || name}</span>
                <span className="truncate max-sm:hidden">{name}</span>
                {id === "ats" && (
                  <span className="rounded-full px-1.5 text-[11px] font-bold text-white max-[360px]:hidden" style={{ background: tone.color }}>
                    {ats.score}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="card mt-4 p-4 sm:p-6">
            {tab === "content" && (
              <>
                {/* Section stepper — mobile pe horizontal scroll */}
                <div className="scrollbar-none -mx-4 mb-6 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
                  {SECTIONS.map(({ id, name, icon: Icon }, i) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSectionIndex(i)}
                      aria-current={i === sectionIndex ? "step" : undefined}
                      className={`flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors ${i === sectionIndex ? "bg-brand-600 text-white dark:bg-brand-500 dark:text-slate-950" : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"}`}
                    >
                      <Icon className="size-4" /> {name}
                    </button>
                  ))}
                </div>

                {section.id === "personal" && (
                  <PersonalInfoForm data={resume.personal_info} onChange={(personal_info) => patch({ personal_info })} removeBackground={removeBackground} setRemoveBackground={setRemoveBackground} />
                )}
                {section.id === "summary" && <SummaryForm data={resume.professional_summary} profession={resume.personal_info.profession} onChange={(professional_summary) => patch({ professional_summary })} />}
                {section.id === "experience" && <ExperienceForm data={resume.experience} onChange={(experience) => patch({ experience })} />}
                {section.id === "education" && <EducationForm data={resume.education} onChange={(education) => patch({ education })} />}
                {section.id === "projects" && <ProjectForm data={resume.projects} onChange={(projects) => patch({ projects })} />}
                {section.id === "certifications" && <CertificationsForm data={resume.certifications} onChange={(certifications) => patch({ certifications })} />}
                {section.id === "skills" && <SkillsForm data={resume.skills} onChange={(skills) => patch({ skills })} />}

                <div className="mt-8 flex items-center justify-between gap-2 border-t border-slate-100 pt-5 dark:border-slate-800">
                  <button type="button" className="btn btn-ghost" onClick={() => setSectionIndex((i) => Math.max(0, i - 1))} disabled={sectionIndex === 0}>
                    <ChevronLeft className="size-4" /> Back
                  </button>
                  <span className="text-xs text-slate-400">
                    {sectionIndex + 1} / {SECTIONS.length}
                  </span>
                  {sectionIndex < SECTIONS.length - 1 ? (
                    <button type="button" className="btn btn-secondary" onClick={() => setSectionIndex((i) => i + 1)}>
                      Next <ChevronRight className="size-4" />
                    </button>
                  ) : (
                    <button type="button" className="btn btn-primary" onClick={() => setTab("ats")}>
                      Check ATS <Gauge className="size-4" />
                    </button>
                  )}
                </div>
              </>
            )}
            {tab === "design" && <DesignPanel resume={resume} onChange={patch} />}
            {tab === "ats" && (
              <AtsPanel
                resume={resume}
                jobDescription={jobDescription}
                setJobDescription={setJobDescription}
                onAddSkill={(k) => {
                  if (!resume.skills.some((s) => s.toLowerCase() === k.toLowerCase())) patch({ skills: [...resume.skills, k] });
                  toast.success(`Added "${k}" to skills`);
                }}
              />
            )}
          </div>
        </section>

        {/* ---------- Live preview ---------- */}
        <section className={`min-w-0 ${mobileView === "edit" ? "max-lg:hidden" : ""}`} aria-label="Live preview">
          <div className="lg:sticky lg:top-[8.5rem]">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
                <Eye className="size-4" /> Live preview
              </p>
              <p className="text-xs text-slate-400">A4 · always one page</p>
            </div>
            <PageFitMeter fit={pageFit} resume={resume} />
            <div className="rounded-2xl bg-slate-200/70 p-2 sm:p-4 lg:max-h-[calc(100vh-15rem)] lg:overflow-y-auto dark:bg-slate-900">
              <div className="mx-auto max-w-[794px] overflow-hidden rounded shadow-xl ring-1 ring-black/5">
                <ScaledResume data={resume} />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ---------- Mobile Edit / Preview toggle ---------- */}
      <div className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 p-2 backdrop-blur lg:hidden dark:border-slate-800 dark:bg-slate-950/95" style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}>
        <div role="tablist" aria-label="Mobile view" className="mx-auto grid max-w-md grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1 dark:bg-slate-900">
          {[
            { id: "edit", name: "Edit", icon: PenLine },
            { id: "preview", name: "Preview", icon: Eye },
          ].map(({ id, name, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={mobileView === id}
              onClick={() => {
                setMobileView(id);
                window.scrollTo({ top: 0 });
              }}
              className={`flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold ${mobileView === id ? "bg-white text-slate-900 shadow dark:bg-slate-800 dark:text-white" : "text-slate-500 dark:text-slate-400"}`}
            >
              <Icon className="size-4" /> {name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;
