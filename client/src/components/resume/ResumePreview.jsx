// Resume rendering components:
//  - ResumeDocument: asli A4 page (794px) jisme chuna hua template render hota hai
//  - ScaledResume:   container ki width ke hisaab se page ko scale karke dikhata hai (live preview / thumbnails)
//  - PrintResume:    print/PDF ke liye bina scale wali copy, body me portal se
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import ClassicTemplate from "./templates/ClassicTemplate";
import ModernTemplate from "./templates/ModernTemplate";
import MinimalTemplate from "./templates/MinimalTemplate";
import MinimalImageTemplate from "./templates/MinimalImageTemplate";
import ExecutiveTemplate from "./templates/ExecutiveTemplate";
import AtsTemplate from "./templates/AtsTemplate";
import { PAGE_HEIGHT, PAGE_WIDTH } from "./templates/helpers";

const TEMPLATE_MAP = {
  classic: ClassicTemplate,
  modern: ModernTemplate,
  minimal: MinimalTemplate,
  "minimal-image": MinimalImageTemplate,
  executive: ExecutiveTemplate,
  ats: AtsTemplate,
};

export const ResumeDocument = ({ data, template, accentColor }) => {
  const Template = TEMPLATE_MAP[template || data.template] || ClassicTemplate;
  return (
    <div className="resume-page bg-white text-left" style={{ width: PAGE_WIDTH, minHeight: PAGE_HEIGHT }}>
      <Template data={data} accentColor={accentColor || data.accent_color || "#0F766E"} />
    </div>
  );
};

export const ScaledResume = ({ data, template, accentColor, showPageBreaks = false, className = "" }) => {
  const boxRef = useRef(null);
  const pageRef = useRef(null);
  const [scale, setScale] = useState(0.5);
  const [height, setHeight] = useState(PAGE_HEIGHT);

  // Container resize ho to scale dobara calculate karo
  useLayoutEffect(() => {
    const box = boxRef.current;
    const page = pageRef.current;
    if (!box || !page) return;
    const update = () => {
      setScale(Math.min(1.25, box.clientWidth / PAGE_WIDTH));
      setHeight(page.offsetHeight);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(box);
    ro.observe(page);
    return () => ro.disconnect();
  }, []);

  const pages = Math.max(1, Math.ceil((height - 4) / PAGE_HEIGHT));

  return (
    <div ref={boxRef} className={`resume-scale-box relative w-full overflow-hidden ${className}`} style={{ height: height * scale }}>
      <div ref={pageRef} className="resume-scale absolute top-0 left-0 origin-top-left" style={{ width: PAGE_WIDTH, transform: `scale(${scale})` }}>
        <ResumeDocument data={data} template={template} accentColor={accentColor} />
        {/* Approx page-break lines — user ko pata chale content dusre page pe ja raha hai */}
        {showPageBreaks &&
          Array.from({ length: pages - 1 }, (_, i) => (
            <div key={i} className="pointer-events-none absolute right-0 left-0 border-t-2 border-dashed border-rose-400/70" style={{ top: PAGE_HEIGHT * (i + 1) }}>
              <span className="absolute -top-3 right-2 rounded bg-rose-500 px-2 py-0.5 text-[11px] font-semibold text-white">Page {i + 2}</span>
            </div>
          ))}
      </div>
    </div>
  );
};

// Print ke liye: <body> ka direct child #resume-print (CSS print me sirf ise dikhata hai)
export const PrintResume = ({ data }) => {
  const [node] = useState(() => {
    let el = document.getElementById("resume-print");
    if (!el) {
      el = document.createElement("div");
      el.id = "resume-print";
      document.body.appendChild(el);
    }
    return el;
  });
  return createPortal(<ResumeDocument data={data} />, node);
};

export default ScaledResume;
