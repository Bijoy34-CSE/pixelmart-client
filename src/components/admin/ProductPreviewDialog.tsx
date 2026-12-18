"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatDate, formatFileSize, formatPrice } from "@/lib/format";
import type { AdminProductDetail } from "@/types/admin";

type Props = { productId: string | null; onOpenChange: (open: boolean) => void };

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-medium text-ink">{children}</dd>
    </div>
  );
}

export default function ProductPreviewDialog({ productId, onOpenChange }: Props) {
  const { data: product, isLoading } = useQuery({
    queryKey: ["admin-product", productId],
    queryFn: () => apiFetch<AdminProductDetail>(`/products/admin/${productId}`, { auth: true }).then((r) => r.data),
    enabled: Boolean(productId),
  });

  return (
    <Dialog open={Boolean(productId)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        {isLoading || !product ? (
          <div className="space-y-4">
            <DialogTitle className="sr-only">Loading product</DialogTitle>
            <Skeleton className="aspect-[16/9] rounded-xl" />
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-24" />
          </div>
        ) : (
          <>
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={product.status} />
                {product.category && <span className="text-xs text-muted-foreground">{product.category.name}</span>}
              </div>
              <DialogTitle className="font-heading text-xl">{product.name}</DialogTitle>
              <DialogDescription>{product.shortDescription}</DialogDescription>
            </DialogHeader>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={product.thumbnail} alt="" className="aspect-[4/3] w-full rounded-xl bg-muted object-cover" />
            {product.previewImages.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {product.previewImages.map((src) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={src} src={src} alt="" className="aspect-[4/3] w-full rounded-lg bg-muted object-cover" />
                ))}
              </div>
            )}

            {product.status === "rejected" && product.rejectionReason && (
              <p className="rounded-lg bg-destructive/5 px-3 py-2 text-sm text-destructive">
                <span className="font-medium">Rejected:</span> {product.rejectionReason}
              </p>
            )}

            <dl className="grid grid-cols-2 gap-4 rounded-xl border p-4 text-sm sm:grid-cols-3">
              <Detail label="Seller">{product.seller?.name ?? "Deleted account"}</Detail>
              <Detail label="Price">
                {formatPrice(product.finalPrice)}
                {product.finalPrice < product.price && (
                  <span className="ml-1.5 text-xs font-normal text-muted-foreground line-through">
                    {formatPrice(product.price)}
                  </span>
                )}
              </Detail>
              <Detail label="File">
                {product.fileType} · {formatFileSize(product.fileSize)}
              </Detail>
              <Detail label="Sales">{product.totalSales}</Detail>
              <Detail label="Rating">
                {product.reviewCount ? `${product.averageRating} (${product.reviewCount})` : "No reviews"}
              </Detail>
              <Detail label="Submitted">{formatDate(product.createdAt)}</Detail>
            </dl>

            <div>
              <h3 className="text-sm font-semibold text-ink">Description</h3>
              <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                {product.description}
              </p>
            </div>

            {product.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {product.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-ink">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {product.updates && product.updates.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-ink">Update notes</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                  {[...product.updates].reverse().map((u) => (
                    <li key={u.createdAt}>
                      <span className="text-xs">{formatDate(u.createdAt)}</span> — {u.note}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {product.status === "approved" && (
              <Link
                href={`/products/${product.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                Open public page <ExternalLink className="size-3.5" />
              </Link>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}