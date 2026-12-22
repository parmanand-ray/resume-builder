// Resume rendering components:
//  - ResumeDocument: asli A4 page (794 x 1123px) — hamesha EK hi page; content zyada ho to auto-fit
//  - ScaledResume:   container ki width ke hisaab se page ko scale karke dikhata hai (live preview / thumbnails)
//  - PrintResume:    print/PDF ke liye bina scale wali copy, body me portal se
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FIT_LEVELS, applyFitLevel } from "../../lib/pageFit";
import { FIT_HEIGHT, PAGE_HEIGHT, PAGE_WIDTH, TEMPLATE_MAP } from "./templates/registry";

const PAGE = { width: PAGE_WIDTH, height: PAGE_HEIGHT };

// Ek page ka resume. onFit({ fill, level, overflow, scale }) builder ko batata hai kitna bhara hai.
export const ResumeDocument = ({ data, template, accentColor, onFit }) => {
  const Template = TEMPLATE_MAP[template || data.template] || TEMPLATE_MAP.classic;
  const color = accentColor || data.accent_color || "#0F766E";
  const pageRef = useRef(null);
  const contentRef = useRef(null);
  const onFitRef = useRef(onFit);
  useLayoutEffect(() => {
    onFitRef.current = onFit;
  });

  // Har change pe: density levels ek-ek karke try karo, jo pehla 1 page me aaye wahi lagao
  useLayoutEffect(() => {
    const page = pageRef.current;
    const el = contentRef.current;
    if (!page || !el) return;
    let lastKey = "";

    const fit = () => {
      const pw = page.getBoundingClientRect().width;
      if (!pw) return; // hidden hai (display:none) — measure nahi ho sakta
      const k = PAGE_WIDTH / pw; // parent ka transform scale hatao
      const measure = (lvl, extra = 1) => {
        applyFitLevel(el, lvl, PAGE, extra, true);
        return el.getBoundingClientRect().height * k;
      };
      const natural = measure(FIT_LEVELS[0]);
      let idx = 0;
      let h = natural;
      while (h > FIT_HEIGHT && idx < FIT_LEVELS.length - 1) h = measure(FIT_LEVELS[++idx]);

      // Last fallback: minimum density pe bhi lamba hai — poora page scale-down (warning builder me dikhegi)
      const overflow = h > FIT_HEIGHT;
      let extra = 1;
      if (overflow) {
        extra = (FIT_HEIGHT - 2) / h;
        // Line-wrap thoda badal sakta hai, isliye ek-do baar dobara check
        for (let i = 0; i < 3 && measure(FIT_LEVELS[idx], extra) > FIT_HEIGHT; i++) extra *= 0.97;
      }
      applyFitLevel(el, FIT_LEVELS[idx], PAGE, extra, false);

      const info = { fill: natural / FIT_HEIGHT, level: idx, overflow, scale: extra };
      const key = `${Math.round(info.fill * 100)}|${idx}|${overflow}|${extra.toFixed(3)}`;
      if (key !== lastKey) {
        lastKey = key;
        page.dataset.fit = overflow ? "overflow" : idx ? "fitted" : "natural";
        onFitRef.current?.(info);
      }
    };

    fit();
    // Photo load / font load se height badle to dobara fit
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    ro.observe(page);
    let alive = true;
    document.fonts?.ready.then(() => alive && fit());
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, [data, Template, color]);

  return (
    <div ref={pageRef} className="resume-page relative overflow-hidden bg-white text-left" style={{ width: PAGE_WIDTH, height: PAGE_HEIGHT }}>
      <div ref={contentRef} className="resume-content">
        <Template data={data} accentColor={color} />
      </div>
    </div>
  );
};

export const ScaledResume = ({ data, template, accentColor, onFit, className = "" }) => {
  const boxRef = useRef(null);
  const [scale, setScale] = useState(0.5);

  // Container resize ho to scale dobara calculate karo
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const update = () => setScale(Math.min(1.25, box.clientWidth / PAGE_WIDTH));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={boxRef} className={`resume-scale-box relative w-full overflow-hidden ${className}`} style={{ height: PAGE_HEIGHT * scale }}>
      <div className="resume-scale absolute top-0 left-0 origin-top-left" style={{ width: PAGE_WIDTH, transform: `scale(${scale})` }}>
        <ResumeDocument data={data} template={template} accentColor={accentColor} onFit={onFit} />
      </div>
    </div>
  );
};

// Print ke liye: <body> ka direct child #resume-print (CSS print me sirf ise dikhata hai).
// Screen pe ye off-screen rehta hai (display:none nahi) taaki auto-fit measure kar sake.
// onFit yahan se lena behtar hai: ye copy hamesha measure ho sakti hai (mobile pe preview hidden ho tab bhi)
export const PrintResume = ({ data, onFit }) => {
  const [node] = useState(() => {
    let el = document.getElementById("resume-print");
    if (!el) {
      el = document.createElement("div");
      el.id = "resume-print";
      el.setAttribute("aria-hidden", "true");
      document.body.appendChild(el);
    }
    return el;
  });
  return createPortal(<ResumeDocument data={data} onFit={onFit} />, node);
};

export default ScaledResume;
