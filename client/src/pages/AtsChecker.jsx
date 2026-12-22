// Public ATS Checker — koi bhi (bina login) apna resume PDF upload karke ATS score dekh sakta hai.
// File browser me hi pdf.js se padhi jaati hai — server pe upload nahi hoti.
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileText,
  FileWarning,
  Lightbulb,
  RotateCcw,
  ShieldCheck,
  Target,
  UploadCloud,
  Wand2,
  X,
  XCircle,
} from "lucide-react";
import PublicNavbar from "../components/layout/PublicNavbar";
import SiteFooter from "../components/layout/SiteFooter";
import ScoreRing from "../components/ui/ScoreRing";
import { Spinner } from "../components/ui/Loader";
import { analyzeText } from "../lib/atsText";
import { PENDING_IMPORT_KEY } from "../lib/constants";

const MAX_BYTES = 5 * 1024 * 1024;

// File type/size check — saaf English messages
const validateFile = (file) => {
  if (!file) return "Choose a file first.";
  const name = file.name.toLowerCase();
  if (/\.(docx?|odt|rtf)$/.test(name)) return "Word documents aren't supported yet. In Word or Google Docs use File → Save as / Download → PDF, then upload the PDF.";
  if (!(file.type === "application/pdf" || name.endsWith(".pdf"))) return "Please upload a PDF file (.pdf).";
  if (file.size === 0) return "This file is empty.";
  if (file.size > MAX_BYTES) return `This file is ${(file.size / 1024 / 1024).toFixed(1)} MB. The maximum size is 5 MB.`;
  return "";
};

const barColor = (s) => (s >= 80 ? "bg-emerald-500" : s >= 60 ? "bg-blue-500" : s >= 40 ? "bg-amber-500" : "bg-rose-500");
const PRIORITY = {
  high: { label: "High", cls: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300" },
  medium: { label: "Medium", cls: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300" },
  low: { label: "Low", cls: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300" },
};

const AtsChecker = () => {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const dropRef = useRef(null);
  const resultRef = useRef(null);
  const [file, setFile] = useState(null);
  const [jd, setJd] = useState("");
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [parsed, setParsed] = useState(null); // { text, numPages }
  const [report, setReport] = useState(null);

  useEffect(() => {
    document.title = "Free ATS Resume Checker — ProResume AI";
  }, []);

  const pick = (f) => {
    setReport(null);
    setParsed(null);
    const msg = validateFile(f);
    setError(msg);
    setFile(msg ? null : f);
  };

  const check = async (e) => {
    e?.preventDefault();
    if (!file) return setError("Choose a PDF resume first.");
    setBusy(true);
    setError("");
    try {
      // pdf.js heavy hai — sirf zarurat pe load
      const { readPdf } = await import("../utils/pdfParser");
      const data = parsed || (await readPdf(file));
      setParsed(data);
      setReport(analyzeText(data, jd));
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (err) {
      setError(err.message || "Could not read this PDF.");
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setFile(null);
    setParsed(null);
    setReport(null);
    setError("");
    if (inputRef.current) inputRef.current.value = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
    dropRef.current?.focus({ preventScroll: true });
  };

  // Parsed text ko builder me import karo (login nahi hai to /app pehle login dikhayega, phir import continue)
  const fixInBuilder = () => {
    sessionStorage.setItem(PENDING_IMPORT_KEY, JSON.stringify({ text: parsed.text.slice(0, 20000), title: file?.name.replace(/\.pdf$/i, "") || "Imported resume" }));
    navigate("/app?import=ats");
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <PublicNavbar />
      <main>
        {/* ---------- Upload ---------- */}
        <section className="relative overflow-hidden border-b border-slate-200/70 bg-white dark:border-slate-800 dark:bg-slate-950">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-brand-50 to-transparent dark:from-brand-500/5" aria-hidden="true" />
          <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            <div>
              <p className="eyebrow">Free ATS Checker</p>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">Will your resume pass the ATS?</h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                Upload your resume and get an instant score with a clear breakdown — parseability, contact info, sections, content quality and job keywords — plus specific fixes.
              </p>
              <p className="mt-5 inline-flex items-start gap-2 rounded-xl bg-brand-50 px-3 py-2 text-sm font-medium text-brand-800 dark:bg-brand-500/10 dark:text-brand-300">
                <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Your file is processed in your browser and never uploaded.
              </p>
            </div>

            <form onSubmit={check} className="card p-4 sm:p-6" aria-label="Check your resume">
              <input
                ref={inputRef}
                id="ats-file"
                type="file"
                accept="application/pdf,.pdf,.doc,.docx"
                className="sr-only"
                tabIndex={-1}
                onChange={(e) => pick(e.target.files?.[0])}
              />
              <div
                ref={dropRef}
                role="button"
                tabIndex={0}
                aria-describedby="ats-drop-help"
                aria-label={file ? `Selected file ${file.name}. Press Enter to choose a different file.` : "Upload your resume PDF. Press Enter to choose a file."}
                onClick={() => inputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    inputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDrag(true);
                }}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDrag(false);
                  pick(e.dataTransfer.files?.[0]);
                }}
                data-testid="ats-dropzone"
                className={`flex min-h-44 cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors outline-none focus-visible:ring-4 focus-visible:ring-brand-500/30 ${
                  drag ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10" : "border-slate-300 hover:border-brand-400 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-900"
                }`}
              >
                {file ? (
                  <>
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                      <FileText className="size-6" aria-hidden="true" />
                    </span>
                    <p className="max-w-full truncate font-semibold">{file.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{(file.size / 1024).toFixed(0)} KB · click or drop to replace</p>
                  </>
                ) : (
                  <>
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      <UploadCloud className="size-6" aria-hidden="true" />
                    </span>
                    <p className="font-semibold">
                      Drop your resume here or <span className="text-brand-600 underline underline-offset-2 dark:text-brand-400">browse</span>
                    </p>
                  </>
                )}
                <p id="ats-drop-help" className="text-xs text-slate-500 dark:text-slate-400">
                  PDF only · up to 5 MB
                </p>
              </div>

              {error && (
                <p className="mt-3 flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" role="alert">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  {error}
                </p>
              )}

              <label htmlFor="ats-jd" className="label mt-5">
                <Target className="size-3.5" aria-hidden="true" /> Job description <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <textarea
                id="ats-jd"
                rows={4}
                className="input"
                placeholder="Paste the job posting to see which keywords you match and which are missing"
                value={jd}
                onChange={(e) => setJd(e.target.value)}
                maxLength={15000}
              />
              <button type="submit" className="btn btn-primary mt-4 w-full py-3 text-base" disabled={busy || !file}>
                {busy ? <Spinner className="size-4" /> : <Wand2 className="size-4" aria-hidden="true" />}
                {busy ? "Checking…" : report ? "Check again" : "Check my resume"}
              </button>
            </form>
          </div>
        </section>

        {/* ---------- Results ---------- */}
        {report && (
          <section ref={resultRef} className="mx-auto max-w-6xl scroll-mt-20 px-4 py-10 sm:px-6 sm:py-14" aria-live="polite" data-testid="ats-results">
            {!report.readable ? (
              <div className="card flex flex-col items-start gap-4 p-6 sm:flex-row" data-testid="ats-unreadable">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                  <FileWarning className="size-6" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-xl font-bold">We can't read text in this PDF</h2>
                  <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">{report.suggestions[0].text}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Link to="/app?state=register" className="btn btn-primary">
                      Build a text-based resume <ArrowRight className="size-4" />
                    </Link>
                    <button type="button" className="btn btn-secondary" onClick={reset}>
                      <RotateCcw className="size-4" /> Check another file
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* Score + CTAs */}
                <div className="card grid gap-6 p-5 sm:p-6 md:grid-cols-[1fr_auto] md:items-center">
                  <div>
                    <h2 className="sr-only">Your ATS score</h2>
                    <ScoreRing score={report.score} size={112} caption={report.score >= 80 ? "Your resume is in great shape for ATS." : "Fix the suggestions below to raise your score."} />
                    <dl className="mt-5 grid grid-cols-3 gap-2 text-center sm:max-w-md">
                      {[
                        { k: "Pages", v: report.numPages },
                        { k: "Words", v: report.wordCount },
                        { k: "Keyword match", v: report.keywords ? `${report.keywords.score}%` : "—" },
                      ].map((s) => (
                        <div key={s.k} className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-950">
                          <dt className="text-[11px] text-slate-500 dark:text-slate-400">{s.k}</dt>
                          <dd className="text-lg font-bold tabular-nums">{s.v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row md:flex-col">
                    <button type="button" className="btn btn-primary" onClick={fixInBuilder}>
                      <Wand2 className="size-4" /> Fix it in the builder
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={reset}>
                      <RotateCcw className="size-4" /> Check another file
                    </button>
                  </div>
                </div>

                <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
                  {/* Breakdown */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    {report.categories.map((c) => (
                      <div key={c.id} className="card p-5" data-testid={`ats-cat-${c.id}`}>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-bold">{c.name}</h3>
                          <span className="text-sm font-bold tabular-nums">{c.score}/100</span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" aria-hidden="true">
                          <div className={`h-full rounded-full ${barColor(c.score)}`} style={{ width: `${c.score}%` }} />
                        </div>
                        <ul className="mt-4 space-y-2 text-sm">
                          {c.checks.map((ch) => (
                            <li key={ch.label} className="flex items-start gap-2">
                              {ch.ok ? (
                                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-label="Passed" />
                              ) : ch.optional || ch.warn ? (
                                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-500" aria-label="Warning" />
                              ) : (
                                <XCircle className="mt-0.5 size-4 shrink-0 text-rose-500" aria-label="Failed" />
                              )}
                              <span className={`min-w-0 break-words ${ch.ok ? "text-slate-700 dark:text-slate-200" : "text-slate-600 dark:text-slate-300"}`}>{ch.label}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}

                    {/* Keywords */}
                    <div className="card p-5 sm:col-span-2" data-testid="ats-keywords">
                      <h3 className="flex items-center gap-2 font-bold">
                        <Target className="size-4 text-brand-600" aria-hidden="true" /> Job keywords
                      </h3>
                      {report.keywords ? (
                        <>
                          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            {report.keywords.matched.length} of {report.keywords.matched.length + report.keywords.missing.length} keywords found in your resume.
                          </p>
                          <p className="mt-4 text-xs font-semibold tracking-wider text-slate-500 uppercase">Matched</p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {report.keywords.matched.length ? (
                              report.keywords.matched.map((k) => (
                                <span key={k} className="chip bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
                                  <CheckCircle2 className="size-3" aria-hidden="true" /> {k}
                                </span>
                              ))
                            ) : (
                              <span className="text-sm text-slate-500">None yet</span>
                            )}
                          </div>
                          <p className="mt-4 text-xs font-semibold tracking-wider text-slate-500 uppercase">Missing</p>
                          <div className="mt-2 flex flex-wrap gap-1.5" data-testid="ats-missing">
                            {report.keywords.missing.length ? (
                              report.keywords.missing.map((k) => (
                                <span key={k} className="chip bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300">
                                  <X className="size-3" aria-hidden="true" /> {k}
                                </span>
                              ))
                            ) : (
                              <span className="text-sm text-slate-500">Nothing missing — great match!</span>
                            )}
                          </div>
                        </>
                      ) : (
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Paste a job description above (at least a few sentences) and press “Check again” to see matched and missing keywords.</p>
                      )}
                    </div>
                  </div>

                  {/* Suggestions */}
                  <div className="card h-fit p-5" data-testid="ats-suggestions">
                    <h3 className="flex items-center gap-2 font-bold">
                      <Lightbulb className="size-4 text-amber-500" aria-hidden="true" /> Suggestions
                    </h3>
                    <ol className="mt-4 space-y-3">
                      {report.suggestions.map((s, i) => (
                        <li key={i} className="flex items-start gap-3 text-sm leading-relaxed">
                          <span className={`chip mt-0.5 shrink-0 ${PRIORITY[s.priority].cls}`}>{PRIORITY[s.priority].label}</span>
                          <span className="min-w-0 text-slate-700 dark:text-slate-200">{s.text}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </>
            )}
          </section>
        )}

        {!report && (
          <section className="mx-auto grid max-w-6xl gap-4 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
            {[
              { t: "Parseability", d: "Real, selectable text? Page count and length." },
              { t: "Contact info", d: "Email, phone, LinkedIn/GitHub and location." },
              { t: "Sections", d: "Standard headings ATS software recognises." },
              { t: "Content quality", d: "Action verbs, numbers, clichés and long bullets." },
            ].map((x) => (
              <div key={x.t} className="card p-5">
                <p className="font-bold">{x.t}</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{x.d}</p>
              </div>
            ))}
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
};

export default AtsChecker;
