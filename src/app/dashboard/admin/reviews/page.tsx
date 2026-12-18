"use client";

import { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import Pagination from "@/components/explore/Pagination";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import ReasonField, { MIN_REASON } from "@/components/admin/ReasonField";
import UserAvatar from "@/components/admin/UserAvatar";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AdminReviewRow } from "@/types/admin";

const TABS = [
  { value: "published", label: "Published" },
  { value: "removed", label: "Removed" },
  { value: "", label: "All" },
];

function StarRow({ rating }: { rating: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={cn("size-3.5", n <= rating ? "fill-chart-4 text-chart-4" : "text-border")} />
      ))}
    </span>
  );
}

export default function AdminReviewsPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("published");
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<AdminReviewRow | null>(null);
  const [reason, setReason] = useState("");

  const params = new URLSearchParams({ page: String(page), limit: "10" });
  if (status) params.set("status", status);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["admin-reviews", status, page],
    queryFn: () => apiFetch<AdminReviewRow[]>(`/reviews/admin?${params}`, { auth: true }),
    placeholderData: keepPreviousData,
  });

  const close = () => {
    setTarget(null);
    setReason("");
  };

  const mutation = useMutation({
    mutationFn: (review: AdminReviewRow) =>
      apiFetch(`/reviews/${review._id}/remove`, { method: "PATCH", auth: true, body: { reason: reason.trim() } }),
    onSuccess: () => {
      toast.success("Review removed. The product rating was recalculated.");
      queryClient.invalidateQueries({ queryKey: ["admin-reviews"] });
      close();
    },
    onError: (error) => toast.error(error.message),
  });

  const reviews = data?.data ?? [];
  const meta = data?.meta;

  return (
    <>
      <PageHeader title="Reviews" description="Remove reviews that break the rules. Removed reviews stop counting toward ratings." />

      <div className="mb-6 flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter by status">
        {TABS.map((tab) => (
          <button
            key={tab.label}
            role="tab"
            aria-selected={status === tab.value}
            onClick={() => {
              setStatus(tab.value);
              setPage(1);
            }}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              status === tab.value ? "border-ink bg-ink text-white" : "bg-card text-muted-foreground hover:text-ink"
            )}
          >
            {tab.label}
          </button>
        ))}
        {meta && <p className="ml-auto text-sm text-muted-foreground">{meta.total} total</p>}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card px-6 py-16 text-center text-sm text-muted-foreground">
          No reviews here.
        </div>
      ) : (
        <ul className={cn("space-y-3 transition-opacity", isFetching && "opacity-70")}>
          {reviews.map((review) => (
            <li key={review._id} className="rounded-2xl border bg-card p-5">
              <div className="flex flex-wrap items-start gap-4">
                {review.product && (
                  <Link href={`/products/${review.product.slug}`} target="_blank" className="flex min-w-0 items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={review.product.thumbnail}
                      alt=""
                      className="aspect-[4/3] w-16 shrink-0 rounded-lg bg-muted object-cover"
                    />
                    <span className="line-clamp-2 max-w-48 text-sm font-medium text-ink hover:underline">
                      {review.product.name}
                    </span>
                  </Link>
                )}

                <div className="min-w-0 flex-1 basis-72">
                  <div className="flex flex-wrap items-center gap-2">
                    {review.buyer && <UserAvatar user={review.buyer} size="size-6" />}
                    <span className="text-sm font-medium text-ink">{review.buyer?.name ?? "Deleted account"}</span>
                    <StarRow rating={review.rating} />
                    <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</span>
                    <StatusBadge status={review.status} />
                  </div>
                  <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">{review.comment}</p>
                  {review.status === "removed" && review.moderationReason && (
                    <p className="mt-3 rounded-lg bg-destructive/5 px-3 py-2 text-xs text-destructive">
                      <span className="font-medium">Removed:</span> {review.moderationReason}
                    </p>
                  )}
                </div>

                {review.status === "published" && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-destructive hover:text-destructive"
                    onClick={() => setTarget(review)}
                  >
                    <Trash2 /> Remove
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {meta && (
        <div className="mt-6">
          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
        </div>
      )}

      <ConfirmDialog
        open={target !== null}
        onOpenChange={(open) => !open && close()}
        loading={mutation.isPending}
        onConfirm={() => target && mutation.mutate(target)}
        confirmDisabled={reason.trim().length < MIN_REASON}
        destructive
        title="Remove this review?"
        confirmLabel="Remove review"
        description={
          <>
            It disappears from <b>{target?.product?.name}</b> and the rating is recalculated. The buyer will see your
            reason in their reviews.
          </>
        }
      >
        <ReasonField
          value={reason}
          onChange={setReason}
          placeholder="e.g. Contains personal contact details, which aren't allowed in reviews."
        />
      </ConfirmDialog>
    </>
  );
}