import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import CompareView from "@/components/compare/CompareView";

export const metadata: Metadata = {
  title: "Compare products | PixelMart",
  description: "Put up to three products side by side.",
};

export default function ComparePage() {
  return (
    <div className="page-container py-14">
      <p className="text-sm font-semibold tracking-widest text-primary uppercase">Compare</p>
      <h1 className="mt-3 font-heading text-4xl font-bold tracking-tight text-ink">Side by side</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">
        Price, ratings, files and updates for up to three products, straight from the live catalog.
      </p>
      <div className="mt-10">
        <Suspense fallback={<Skeleton className="h-[520px] rounded-3xl" />}>
          <CompareView />
        </Suspense>
      </div>
    </div>
  );
}