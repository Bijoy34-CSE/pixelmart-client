export const FILE_TYPES = [
  "ZIP", "PDF", "EPUB", "Figma", "PSD", "AI", "SVG", "PNG", "PPTX", "Keynote", "TTF/OTF", "BLEND/GLB",
] as const;

export const SORT_OPTIONS = [
  { value: "newest", label: "Recently added" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "popular", label: "Best selling" },
] as const;