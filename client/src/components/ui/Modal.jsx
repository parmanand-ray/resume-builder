// Reusable modal — Esc se band, background click se band, focus andar rehta hai.
import { useEffect, useRef } from "react";
import { X } from "lucide-react";

const Modal = ({ open, onClose, title, description, children, size = "max-w-md" }) => {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onKey);
    // Modal khulte hi pehle input pe focus
    const t = setTimeout(() => panelRef.current?.querySelector("input, textarea, button")?.focus(), 30);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      clearTimeout(t);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={onClose}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
        className={`card relative w-full ${size} max-h-[92vh] overflow-y-auto rounded-b-none p-6 shadow-2xl sm:rounded-2xl`}
      >
        <button type="button" onClick={onClose} className="icon-btn absolute top-3 right-3" aria-label="Close">
          <X className="size-5" />
        </button>
        {title && <h2 className="pr-8 text-lg font-bold text-slate-900 dark:text-white">{title}</h2>}
        {description && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>}
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
};

export default Modal;
