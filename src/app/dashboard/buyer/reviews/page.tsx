"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Pencil, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/dashboard/PageHeader";
import { Stars } from "@/components/reviews/Stars";
import ReviewDialog from "@/components/reviews/ReviewDialog";
import DeleteReviewButton from "@/components/reviews/DeleteReviewButton";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { MyReview } from "@/types/review";
import type { LibraryItem } from "@/types/order";

type DialogTarget = { productId: string; productName: string; existing?: { _id: string; rating: number; comment: string } };

export default function MyReviewsPage() {
  const [target, setTarget] = useState<DialogTarget | null>(null);

  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ["my-reviews"],
    queryFn: () => apiFetch<MyReview[]>("/reviews/mine", { auth: true }).then((res) => res.data),
  });

  const { data: library = [] } = useQuery({
    queryKey: ["my-library"],
    queryFn: () => apiFetch<LibraryItem[]>("/orders/my/library", { auth: true }).then((res) => res.data),
  });

  // products this buyer owns but hasn't reviewed yet
  const reviewedIds = new Set(reviews.map((review) => review.product?._id));
  const waiting = library.filter((item) => !reviewedIds.has(item.productId));

  return (
    <>
      <PageHeader title="My Reviews" description="Reviews you've written for products you bought." />

      {waiting.length > 0 && (
        <section className="mb-10">
          <h2 className="text-lg font-semibold">Waiting for your review</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {waiting.map((item) => (
              <div key={item.productId} className="flex items-center gap-4 rounded-2xl border bg-card p-4">
                <span className="relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-xl bg-muted">
                  <Image src={item.thumbnail} alt="" fill sizes="80px" className="object-cover" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{item.name}</p>
                  <Button
                    size="sm"
                    className="mt-2"
                    onClick={() => setTarget({ productId: item.productId, productName: item.name })}
                  >
                    Write a review
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <h2 className="mb-4 text-lg font-semibold">Your reviews</h2>
      {isLoading ? (
        <Skeleton className="h-32 rounded-2xl" />
      ) : reviews.length === 0 ? (
        <p className="rounded-2xl border border-dashed bg-card p-10 text-center text-muted-foreground">
          You haven&apos;t written any reviews yet.
        </p>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <article key={review._id} className="rounded-2xl border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  {review.product && (
                    <span className="relative aspect-[4/3] w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                      <Image src={review.product.thumbnail} alt="" fill sizes="64px" className="object-cover" />
                    </span>
                  )}
                  <div className="min-w-0">
                    {review.product ? (
                      <Link href={`/products/${review.product.slug}`} className="truncate font-semibold hover:text-primary">
                        {review.product.name}
                      </Link>
                    ) : (
                      <p className="font-semibold">Product no longer available</p>
                    )}
                    <div className="mt-1 flex items-center gap-2">
                      <Stars value={review.rating} />
                      <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</span>
                    </div>
                  </div>
                </div>

                {review.status === "published" && review.product && (
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setTarget({
                          productId: review.product!._id,
                          productName: review.product!.name,
                          existing: { _id: review._id, rating: review.rating, comment: review.comment },
                        })
                      }
                    >
                      <Pencil /> Edit
                    </Button>
                    <DeleteReviewButton reviewId={review._id} productId={review.product._id} />
                  </div>
                )}
              </div>

              <p className="mt-3 text-sm leading-relaxed">{review.comment}</p>

              {review.status === "removed" && (
                <p className="mt-3 flex gap-2 rounded-lg bg-destructive/5 p-3 text-sm text-destructive">
                  <ShieldAlert className="size-4 shrink-0" />
                  Removed by a moderator: {review.moderationReason}
                </p>
              )}
            </article>
          ))}
        </div>
      )}

      {target && (
        <ReviewDialog
          open={!!target}
          onOpenChange={(open) => !open && setTarget(null)}
          productId={target.productId}
          productName={target.productName}
          existing={target.existing ?? null}
        />
      )}
    </>
  );
}