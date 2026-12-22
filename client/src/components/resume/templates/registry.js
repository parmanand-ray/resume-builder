// Template id -> component ka map. Naya template jodna ho to yahan + lib/constants.js (TEMPLATES)
// + server/models/Resume.js (TEMPLATES enum) teeno jagah add karo.
import ClassicTemplate from "./ClassicTemplate";
import ModernTemplate from "./ModernTemplate";
import MinimalTemplate from "./MinimalTemplate";
import MinimalImageTemplate from "./MinimalImageTemplate";
import ExecutiveTemplate from "./ExecutiveTemplate";
import AtsTemplate from "./AtsTemplate";
import NovaTemplate from "./NovaTemplate";
import SidebarTemplate from "./SidebarTemplate";
import CompactTemplate from "./CompactTemplate";
import ElegantTemplate from "./ElegantTemplate";
import TimelineTemplate from "./TimelineTemplate";

export { FIT_HEIGHT, PAGE_HEIGHT, PAGE_WIDTH } from "./helpers";

export const TEMPLATE_MAP = {
  classic: ClassicTemplate,
  modern: ModernTemplate,
  minimal: MinimalTemplate,
  "minimal-image": MinimalImageTemplate,
  executive: ExecutiveTemplate,
  ats: AtsTemplate,
  nova: NovaTemplate,
  sidebar: SidebarTemplate,
  compact: CompactTemplate,
  elegant: ElegantTemplate,
  timeline: TimelineTemplate,
};
