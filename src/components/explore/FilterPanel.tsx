"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FILE_TYPES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/product";

type FilterPanelProps = {
  categories: Category[];
  params: Record<string, string>;
  onChange: (updates: Record<string, string | null>) => void;
};

const optionClass =
  "flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-muted";
const activeClass = "bg-primary/10 font-medium text-primary hover:bg-primary/10";

export default function FilterPanel({ categories, params, onChange }: FilterPanelProps) {
  const [minPrice, setMinPrice] = useState(params.minPrice ?? "");
  const [maxPrice, setMaxPrice] = useState(params.maxPrice ?? "");

  // keep the inputs in sync when filters are cleared from outside
  useEffect(() => {
    setMinPrice(params.minPrice ?? "");
    setMaxPrice(params.maxPrice ?? "");
  }, [params.minPrice, params.maxPrice]);

  const selectedTypes = params.fileType ? params.fileType.split(",") : [];

  const toggleType = (type: string) => {
    const next = selectedTypes.includes(type)
      ? selectedTypes.filter((t) => t !== type)
      : [...selectedTypes, type];
    onChange({ fileType: next.length ? next.join(",") : null });
  };

  const applyPrice = (e: React.FormEvent) => {
    e.preventDefault();
    if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) {
      toast.error("Minimum price can't be higher than the maximum");
      return;
    }
    onChange({ minPrice: minPrice || null, maxPrice: maxPrice || null });
  };

  return (
    <div className="space-y-8">
      <section>
        <h3 className="text-sm font-semibold">Category</h3>
        <ul className="mt-3 space-y-0.5">
          <li>
            <button
              type="button"
              onClick={() => onChange({ category: null })}
              className={cn(optionClass, !params.category && activeClass)}
            >
              All categories
            </button>
          </li>
          {categories.map((category) => (
            <li key={category._id}>
              <button
                type="button"
                onClick={() => onChange({ category: category.slug })}
                className={cn(optionClass, params.category === category.slug && activeClass)}
              >
                <span>{category.name}</span>
                <span className="text-xs text-muted-foreground">{category.productCount ?? 0}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="text-sm font-semibold">Price (USD)</h3>
        <form onSubmit={applyPrice} className="mt-3 space-y-2">
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={0}
              placeholder="Min"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              aria-label="Minimum price"
            />
            <span className="text-muted-foreground">–</span>
            <Input
              type="number"
              min={0}
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              aria-label="Maximum price"
            />
          </div>
          <Button type="submit" variant="secondary" size="sm" className="w-full">
            Apply price
          </Button>
        </form>
      </section>

      <section>
        <h3 className="text-sm font-semibold">Rating</h3>
        <ul className="mt-3 space-y-0.5">
          {[null, "4", "3", "2"].map((rating) => (
            <li key={rating ?? "any"}>
              <button
                type="button"
                onClick={() => onChange({ rating })}
                className={cn(optionClass, (params.rating ?? null) === rating && activeClass)}
              >
                {rating ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Star className="size-4 fill-chart-4 text-chart-4" />
                    {rating} & up
                  </span>
                ) : (
                  "Any rating"
                )}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="text-sm font-semibold">File type</h3>
        <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5">
          {FILE_TYPES.map((type) => (
            <div key={type} className="flex items-center gap-2">
              <Checkbox
                id={`type-${type}`}
                checked={selectedTypes.includes(type)}
                onCheckedChange={() => toggleType(type)}
              />
              <Label htmlFor={`type-${type}`} className="cursor-pointer text-sm font-normal">
                {type}
              </Label>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}