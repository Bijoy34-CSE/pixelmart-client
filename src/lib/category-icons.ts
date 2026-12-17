import {
  BookOpen,
  CodeXml,
  LayoutTemplate,
  Palette,
  PanelsTopLeft,
  Presentation,
  Shapes,
  Type,
  type LucideIcon,
} from "lucide-react";

// categories store an icon name; this turns it into the actual component
export const categoryIcons: Record<string, LucideIcon> = {
  "layout-template": LayoutTemplate,
  "panels-top-left": PanelsTopLeft,
  "code-xml": CodeXml,
  palette: Palette,
  shapes: Shapes,
  "book-open": BookOpen,
  presentation: Presentation,
  type: Type,
};