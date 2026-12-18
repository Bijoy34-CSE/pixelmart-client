import type { ProductCardData } from "./product";

export type AiPick = ProductCardData & { reason: string };

export type AiRecommendation = {
  source: "ai" | "fallback";
  summary: string;
  maxPrice?: number;
  products: AiPick[];
};