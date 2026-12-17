"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { PackageSearch, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import ProductCard from "@/components/product/ProductCard";
import FilterPanel from "./FilterPanel";
import Pagination from "./Pagination";
import { SORT_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Category, PageMeta, ProductCardData } from "@/types/product";

type ExploreViewProps = {
  products: ProductCardData[];
  meta: PageMeta;
  categories: Category[];
  params: Record<string, string>;
};

export default function ExploreView({ products, meta, categories, params }: ExploreViewProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const navigate = (updates: Record<string, string | null>, scroll = false) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(updates)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    // any filter change starts from page 1
    if (!("page" in updates)) next.delete("page");

    const qs = next.toString();
    startTransition(() => router.push(qs ? `/explore?${qs}` : "/explore", { scroll }));
  };

  const categoryName = categories.find((c) => c.slug === params.category)?.name;

  const chips: { label: string; clear: Record<string, null> }[] = [];
  if (params.search) chips.push({ label: `"${params.search}"`, clear: { search: null } });
  if (categoryName) chips.push({ label: categoryName, clear: { category: null } });
  if (params.minPrice || params.maxPrice) {
    chips.push({
      label: `$${params.minPrice || 0} – ${params.maxPrice ? `$${params.maxPrice}` : "any"}`,
      clear: { minPrice: null, maxPrice: null },
    });
  }
  if (params.rating) chips.push({ label: `${params.rating}★ & up`, clear: { rating: null } });
  if (params.fileType) chips.push({ label: params.fileType.split(",").join(", "), clear: { fileType: null } });

  const from = meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const to = Math.min(meta.page * meta.limit, meta.total);

  const filterPanel = <FilterPanel categories={categories} params={params} onChange={(u) => navigate(u)} />;

  return (
    <div className="page-container grid gap-10 py-10 lg:grid-cols-[250px_1fr]">
      <aside className="hidden lg:block">
        <div className="sticky top-24">{filterPanel}</div>
      </aside>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {meta.total > 0 ? (
              <>
                Showing <span className="font-medium text-ink">{from}–{to}</span> of{" "}
                <span className="font-medium text-ink">{meta.total}</span> products
              </>
            ) : (
              "No products found"
            )}
          </p>

          <div className="flex items-center gap-2">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="lg:hidden">
                  <SlidersHorizontal /> Filters
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80 overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <div className="px-4 pb-8">{filterPanel}</div>
              </SheetContent>
            </Sheet>

            <Select
              value={params.sort ?? "newest"}
              onValueChange={(value) => navigate({ sort: value === "newest" ? null : value })}
            >
              <SelectTrigger className="w-[190px]" aria-label="Sort products">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {chips.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {chips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => navigate(chip.clear)}
                className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-xs font-medium transition-colors hover:border-primary hover:text-primary"
              >
                {chip.label}
                <X className="size-3" />
              </button>
            ))}
            <button
              type="button"
              onClick={() => startTransition(() => router.push("/explore", { scroll: false }))}
              className="text-xs font-medium text-muted-foreground underline-offset-4 hover:underline"
            >
              Clear all
            </button>
          </div>
        )}

        <div className={cn("mt-6 transition-opacity", isPending && "pointer-events-none opacity-60")}>
          {products.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product, i) => (
                <motion.div
                  key={product._id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: Math.min(i, 8) * 0.04 }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="grid place-items-center rounded-3xl border border-dashed bg-card px-6 py-20 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
                <PackageSearch className="size-7" />
              </span>
              <h2 className="mt-5 text-xl font-semibold">Nothing matches those filters</h2>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                Try a different keyword, widen the price range, or clear a few filters.
              </p>
              <Button className="mt-6" onClick={() => router.push("/explore")}>
                Clear all filters
              </Button>
            </div>
          )}
        </div>

        <div className="mt-10">
          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            onPageChange={(page) => navigate({ page: String(page) }, true)}
          />
        </div>
      </div>
    </div>
  );
}