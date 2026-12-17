"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function Stars({ value, className }: { value: number; className?: string }) {
  const rounded = Math.round(value);
  return (
    <span className={cn("inline-flex gap-0.5", className)} aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={cn("size-4", i < rounded ? "fill-chart-4 text-chart-4" : "text-border")} />
      ))}
    </span>
  );
}

const labels = ["Poor", "Fair", "Good", "Very good", "Excellent"];

export function StarRatingInput({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  const [hovered, setHovered] = useState(0);
  const shown = hovered || value;

  return (
    <div className="flex items-center gap-3">
      <div className="flex gap-1" onMouseLeave={() => setHovered(0)} role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
            onMouseEnter={() => setHovered(star)}
            onClick={() => onChange(star)}
            className="transition-transform hover:scale-110"
          >
            <Star className={cn("size-7", star <= shown ? "fill-chart-4 text-chart-4" : "text-border")} />
          </button>
        ))}
      </div>
      {shown > 0 && <span className="text-sm font-medium text-muted-foreground">{labels[shown - 1]}</span>}
    </div>
  );
}