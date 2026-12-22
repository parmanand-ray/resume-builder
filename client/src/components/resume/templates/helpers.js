// Saare resume templates ke common (non-component) helpers.
// Har template section_order follow karta hai, taaki user ka chuna hua order har design me same rahe.
import { Globe, Link2, Mail, MapPin, Phone } from "lucide-react";
import { DEFAULT_SECTION_ORDER } from "../../../lib/constants";
import { hrefOf, prettyUrl } from "../../../lib/resumeUtils";

// A4 @ 96dpi = 794 x 1123 px
export const PAGE_WIDTH = 794;
export const PAGE_HEIGHT = 1123;
// Auto-fit ka target — print me page 296mm (~1118px) clip hota hai, thoda safety margin
export const FIT_HEIGHT = 1116;

// Sirf wahi sections jinme data hai, user ke order me
export const orderedSections = (data, exclude = []) =>
  (data.section_order?.length ? data.section_order : DEFAULT_SECTION_ORDER).filter((key) => {
    if (exclude.includes(key)) return false;
    if (key === "summary") return !!data.professional_summary?.trim();
    return (data[key] || []).length > 0;
  });

// Contact info ki list (icon + text + optional link)
export const contactItems = (pi = {}) =>
  [
    pi.email && { key: "email", icon: Mail, text: pi.email, href: `mailto:${pi.email}` },
    pi.phone && { key: "phone", icon: Phone, text: pi.phone, href: `tel:${pi.phone.replace(/\s/g, "")}` },
    pi.location && { key: "location", icon: MapPin, text: pi.location },
    pi.linkedin && { key: "linkedin", icon: Link2, text: prettyUrl(pi.linkedin), href: hrefOf(pi.linkedin) },
    pi.website && { key: "website", icon: Globe, text: prettyUrl(pi.website), href: hrefOf(pi.website) },
  ].filter(Boolean);

// Profile photo: string URL ya abhi select ki hui File dono handle
export const imageSrc = (image) => {
  if (!image) return "";
  if (typeof image === "string") return image;
  try {
    return URL.createObjectURL(image);
  } catch {
    return "";
  }
};
