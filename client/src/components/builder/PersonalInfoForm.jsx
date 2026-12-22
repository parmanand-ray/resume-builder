// Personal info form — naam, contact, links aur profile photo.
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { BriefcaseBusiness, Camera, Globe, Link2, Mail, MapPin, Phone, User, X } from "lucide-react";
import { SectionHeader } from "./FormKit";
import { imageSrc } from "../resume/templates/helpers";

const FIELDS = [
  { key: "full_name", label: "Full name", icon: User, type: "text", placeholder: "Your full name", autoComplete: "name" },
  { key: "profession", label: "Job title", icon: BriefcaseBusiness, type: "text", placeholder: "Full Stack Developer", autoComplete: "organization-title" },
  { key: "email", label: "Email", icon: Mail, type: "email", placeholder: "you@example.com", autoComplete: "email" },
  { key: "phone", label: "Phone", icon: Phone, type: "tel", placeholder: "+91 98765 43210", autoComplete: "tel" },
  { key: "location", label: "Location", icon: MapPin, type: "text", placeholder: "City, Country", autoComplete: "address-level2" },
  { key: "linkedin", label: "LinkedIn", icon: Link2, type: "text", placeholder: "linkedin.com/in/username" },
  { key: "website", label: "Website / GitHub", icon: Globe, type: "text", placeholder: "github.com/username" },
];

const MAX_IMG_MB = 2;

const PersonalInfoForm = ({ data, onChange, removeBackground, setRemoveBackground }) => {
  const { imageUploadEnabled } = useSelector((s) => s.config);
  const handleChange = (field, value) => onChange({ ...data, [field]: value });
  const src = imageSrc(data.image);

  const pickImage = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return toast.error("Only JPG, PNG or WEBP images are allowed");
    if (file.size > MAX_IMG_MB * 1024 * 1024) return toast.error(`Image must be smaller than ${MAX_IMG_MB}MB`);
    handleChange("image", file);
  };

  return (
    <div>
      <SectionHeader title="Personal information" subtitle="How recruiters can reach you" />

      {/* Profile photo (sirf Photo template me dikhti hai) */}
      <div className="mb-5 flex items-center gap-4 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
        {src ? (
          <img src={src} alt="Profile" className="size-16 shrink-0 rounded-full object-cover ring-2 ring-slate-200 dark:ring-slate-700" />
        ) : (
          <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
            <Camera className="size-6" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">Profile photo</p>
          {imageUploadEnabled ? (
            <>
              <p className="text-xs text-slate-500 dark:text-slate-400">JPG/PNG/WEBP, max {MAX_IMG_MB}MB. Shown in the Photo template.</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <label className="btn btn-sm btn-secondary cursor-pointer">
                  {src ? "Change" : "Upload"}
                  <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp" onChange={pickImage} />
                </label>
                {src && (
                  <button type="button" className="btn btn-sm btn-ghost" onClick={() => handleChange("image", "")}>
                    <X className="size-3.5" /> Remove
                  </button>
                )}
                {data.image && typeof data.image !== "string" && (
                  <label className="flex items-center gap-2 text-xs font-medium">
                    <input type="checkbox" className="size-4 accent-brand-600" checked={removeBackground} onChange={(e) => setRemoveBackground(e.target.checked)} />
                    Remove background
                  </label>
                )}
              </div>
            </>
          ) : (
            <p className="mt-0.5 text-xs text-amber-700 dark:text-amber-400">
              Photo upload is not available right now (image storage is not configured). The Photo template will show your initials.
              {src && (
                <button type="button" className="ml-1 font-semibold underline" onClick={() => handleChange("image", "")}>
                  Remove current photo
                </button>
              )}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map(({ key, label, icon: Icon, type, placeholder, autoComplete }) => (
          <div key={key}>
            <label htmlFor={`pi-${key}`} className="label">
              <Icon className="size-3.5" /> {label}
            </label>
            <input id={`pi-${key}`} type={type} value={data[key] ?? ""} onChange={(e) => handleChange(key, e.target.value)} className="input" placeholder={placeholder} autoComplete={autoComplete} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default PersonalInfoForm;
