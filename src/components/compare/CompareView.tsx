"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Crown, GitCompareArrows, Plus, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMounted } from "@/hooks/useMounted";
import { MAX_COMPARE, useCompare } from "@/store/compare";
import { apiFetch } from "@/lib/api";
import { discountPercent, formatDate, formatFileSize, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import VerifiedBadge from "@/components/shared/VerifiedBadge";
import { isVerifiedSeller } from "@/lib/verification";

import type { CompareProduct } from "@/types/compare";

type Row = {
  label: string;
  render: (p: CompareProduct) => React.ReactNode;
  // returns the id of the clear winner for this row, if there is one
  best?: (products: CompareProduct[]) => string | null;
};

// a winner only counts when values actually differ, and the extreme is unique
const pickBest = (products: CompareProduct[], value: (p: CompareProduct) => number, mode: "min" | "max") => {
  if (products.length < 2) return null;
  const values = products.map(value);
  const target = mode === "min" ? Math.min(...values) : Math.max(...values);
  if (values.every((v) => v === target)) return null;
  if (mode === "max" && target <= 0) return null;
  const winners = products.filter((p) => value(p) === target);
  return winners.length === 1 ? winners[0]._id : null;
};

const ROWS: Row[] = [
  {
    label: "Price",
    render: (p) => (
      <span className="flex flex-wrap items-baseline gap-2">
        <span className="text-lg font-bold text-ink">{formatPrice(p.finalPrice)}</span>
        {p.finalPrice < p.price && <span className="text-sm text-muted-foreground line-through">{formatPrice(p.price)}</span>}
      </span>
    ),
    best: (ps) => pickBest(ps, (p) => p.finalPrice, "min"),
  },
  {
    label: "Discount",
    render: (p) => {
      const off = discountPercent(p.price, p.discountPrice ?? undefined);
      return off > 0 ? <span className="font-medium text-primary">{off}% off</span> : "—";
    },
  },
  {
    label: "Rating",
    render: (p) =>
      p.reviewCount ? (
        <span className="inline-flex items-center gap-1.5">
          <Star className="size-4 fill-chart-4 text-chart-4" />
          <span className="font-medium text-ink">{p.averageRating.toFixed(1)}</span>
          <span className="text-muted-foreground">
            ({p.reviewCount} {p.reviewCount === 1 ? "review" : "reviews"})
          </span>
        </span>
      ) : (
        <span className="text-muted-foreground">No reviews yet</span>
      ),
    best: (ps) => pickBest(ps, (p) => (p.reviewCount ? p.averageRating : 0), "max"),
  },
  {
    label: "Sales",
    render: (p) => p.totalSales,
    best: (ps) => pickBest(ps, (p) => p.totalSales, "max"),
  },
  { label: "Category", render: (p) => p.category?.name ?? "—" },
  { label: "File type", render: (p) => <span className="rounded-md bg-muted px-2 py-0.5 text-sm">{p.fileType}</span> },
  { label: "File size", render: (p) => formatFileSize(p.fileSize) },
  { label: "Preview images", render: (p) => p.previewCount + 1 /* the thumbnail counts too */ },
  {
    label: "Seller",
        render: (p) =>
      p.seller ? (
        <Link href={`/sellers/${p.seller._id}`} className="inline-flex items-center gap-1 text-ink hover:text-primary">
          {p.seller.name}
          {isVerifiedSeller(p.seller) && <VerifiedBadge />}
        </Link>
      ) : (
        "—"
      ),
  },
  {
    label: "Updates",
    render: (p) =>
      p.updateCount ? `${p.updateCount} · last ${formatDate(p.lastUpdateAt!)}` : <span className="text-muted-foreground">None yet</span>,
  },
  { label: "Listed", render: (p) => formatDate(p.createdAt) },
  {
    label: "Tags",
    render: (p) => (
      <span className="flex flex-wrap gap-1">
        {p.tags.slice(0, 6).map((tag) => (
          <span key={tag} className="rounded-full bg-muted px-2 py-0.5 text-xs">
            #{tag}
          </span>
        ))}
      </span>
    ),
  },
];

export default function CompareView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mounted = useMounted();
  const stored = useCompare((s) => s.items);
  const removeStored = useCompare((s) => s.remove);

  // a shared link wins; otherwise use what this visitor picked
  const urlIds = (searchParams.get("ids") ?? "").split(",").filter(Boolean).slice(0, MAX_COMPARE);
  const ids = urlIds.length ? urlIds : mounted ? stored.map((i) => i._id) : [];
  const key = ids.join(",");

  const { data: products = [], isLoading, isError, error } = useQuery({
    queryKey: ["compare", key],
    queryFn: () => apiFetch<CompareProduct[]>(`/products/compare?ids=${key}`).then((res) => res.data),
    enabled: ids.length > 0,
  });

  const removeColumn = (id: string) => {
    removeStored(id);
    const next = ids.filter((x) => x !== id);
    router.replace(next.length ? `/compare?ids=${next.join(",")}` : "/compare", { scroll: false });
  };

  const categories = new Set(products.map((p) => p.category?.name));
  const emptySlots = Math.max(0, MAX_COMPARE - products.length);

  if (!mounted || (ids.length > 0 && isLoading)) {
    return <Skeleton className="h-[520px] rounded-3xl" />;
  }

  if (ids.length === 0 || (!isLoading && products.length === 0 && !isError)) {
    return (
      <div className="flex flex-col items-center rounded-3xl border border-dashed bg-card px-6 py-20 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
          <GitCompareArrows className="size-5" />
        </span>
        <h2 className="mt-4 font-heading text-xl font-semibold text-ink">Nothing to compare yet</h2>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          Tap the compare icon on up to {MAX_COMPARE} products and they&apos;ll line up here side by side.
        </p>
        <Button asChild className="mt-6">
          <Link href="/explore">Explore products</Link>
        </Button>
      </div>
    );
  }

  if (isError) {
    return (
      <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-ink">
        {error.message}
      </div>
    );
  }

  const winners = Object.fromEntries(ROWS.map((row) => [row.label, row.best?.(products) ?? null]));

  return (
    <>
      {categories.size > 1 && (
        <p className="mb-4 rounded-xl bg-chart-4/10 px-4 py-3 text-sm text-ink">
          These products are from different categories, so some rows won&apos;t line up one to one.
        </p>
      )}

      <div className="overflow-x-auto rounded-3xl border bg-card">
        <table className="w-full min-w-[720px] table-fixed text-sm">
          <colgroup>
            <col className="w-40" />
            {Array.from({ length: MAX_COMPARE }).map((_, i) => (
              <col key={i} />
            ))}
          </colgroup>
          <thead>
            <tr className="border-b align-top">
              <th className="p-5 text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {products.length} of {MAX_COMPARE}
              </th>
              {products.map((p) => (
                <th key={p._id} className="p-5 text-left font-normal">
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => removeColumn(p._id)}
                      aria-label={`Remove ${p.name}`}
                      className="absolute top-2 right-2 z-10 grid size-7 place-items-center rounded-full bg-card/90 text-ink shadow-sm hover:bg-destructive hover:text-white"
                    >
                      <X className="size-3.5" />
                    </button>
                    <Link href={`/products/${p.slug}`} className="block overflow-hidden rounded-xl bg-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.thumbnail} alt="" className="aspect-[4/3] w-full object-cover" />
                    </Link>
                  </div>
                  <Link href={`/products/${p.slug}`} className="mt-3 line-clamp-2 block font-heading font-semibold text-ink hover:text-primary">
                    {p.name}
                  </Link>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{p.shortDescription}</p>
                  <Button asChild size="sm" className="mt-3 w-full">
                    <Link href={`/products/${p.slug}`}>View product</Link>
                  </Button>
                </th>
              ))}
              {Array.from({ length: emptySlots }).map((_, i) => (
                <th key={`empty-${i}`} className="p-5">
                  <Link
                    href="/explore"
                    className="grid aspect-[4/3] place-items-center rounded-xl border border-dashed text-muted-foreground transition hover:border-primary hover:text-primary"
                  >
                    <span className="flex flex-col items-center gap-1 text-xs font-medium">
                      <Plus className="size-5" /> Add a product
                    </span>
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.label} className="border-b last:border-0 even:bg-muted/30">
                <th scope="row" className="p-5 text-left text-sm font-medium text-muted-foreground">
                  {row.label}
                </th>
                {products.map((p) => {
                  const isBest = winners[row.label] === p._id;
                  return (
                    <td key={p._id} className={cn("p-5 align-middle", isBest && "bg-teal/5")}>
                      <div className="flex flex-wrap items-center gap-2">
                        {row.render(p)}
                        {isBest && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-teal/15 px-2 py-0.5 text-xs font-medium text-teal">
                            <Crown className="size-3" /> Best
                          </span>
                        )}
                      </div>
                    </td>
                  );
                })}
                {Array.from({ length: emptySlots }).map((_, i) => (
                  <td key={`empty-${i}`} className="p-5" />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}