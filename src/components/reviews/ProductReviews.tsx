"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { BadgeCheck, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Stars } from "./Stars";
import ReviewDialog from "./ReviewDialog";
import DeleteReviewButton from "./DeleteReviewButton";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { ProductReviewsResponse, ReviewEligibility } from "@/types/review";

type ProductReviewsProps = {
  productId: string;
  productSlug: string;
  productName: string;
  averageRating: number;
  reviewCount: number;
};

export default function ProductReviews({ productId, productSlug, productName, averageRating, reviewCount }: ProductReviewsProps) {
  const router = useRouter();
  const { user } = useCurrentUser();
  const [dialogOpen, setDialogOpen] = useState(false);

  const reviews = useInfiniteQuery({
    queryKey: ["product-reviews", productId],
    queryFn: ({ pageParam }) =>
      apiFetch<ProductReviewsResponse>(`/reviews/product/${productId}?page=${pageParam}&limit=5`),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.meta && last.meta.page < last.meta.totalPages ? last.meta.page + 1 : undefined),
  });

  const eligibility = useQuery({
    queryKey: ["review-eligibility", productId],
    queryFn: () => apiFetch<ReviewEligibility>(`/reviews/eligibility/${productId}`, { auth: true }).then((r) => r.data),
    enabled: !!user,
  });

  const items = reviews.data?.pages.flatMap((page) => page.data.items) ?? [];
  const breakdown = reviews.data?.pages[0]?.data.breakdown ?? [];
  const own = eligibility.data?.review;

  // average and count come from the server page; refresh it after a review changes
  const refreshPage = () => router.refresh();

  return (
    <div id="reviews" className="scroll-mt-24">
      <h2 className="text-2xl font-bold">Reviews</h2>

      <div className="mt-6 grid gap-8 rounded-2xl border bg-card p-6 sm:grid-cols-[180px_1fr]">
        <div className="text-center sm:text-left">
          <p className="font-heading text-5xl font-bold">{reviewCount ? averageRating.toFixed(1) : "—"}</p>
          <Stars value={averageRating} className="mt-2" />
          <p className="mt-1 text-sm text-muted-foreground">
            {reviewCount} verified {reviewCount === 1 ? "review" : "reviews"}
          </p>
        </div>
        <ul className="space-y-1.5">
          {breakdown.map((row) => {
            const percent = reviewCount ? (row.count / reviewCount) * 100 : 0;
            return (
              <li key={row.stars} className="flex items-center gap-3 text-sm">
                <span className="w-12 text-muted-foreground">{row.stars} star</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                  <span className="block h-full rounded-full bg-chart-4" style={{ width: `${percent}%` }} />
                </span>
                <span className="w-6 text-right text-muted-foreground">{row.count}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-6">
        {!user ? (
          <p className="text-sm text-muted-foreground">
            <Link href={`/login?redirect=/products/${productSlug}`} className="font-medium text-primary hover:underline">
              Log in
            </Link>{" "}
            to review a product you&apos;ve bought.
          </p>
        ) : eligibility.data?.canReview ? (
          <Button onClick={() => setDialogOpen(true)}>Write a review</Button>
        ) : own?.status === "published" ? (
          <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold">Your review</p>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" onClick={() => setDialogOpen(true)}>
                  <Pencil /> Edit
                </Button>
                <DeleteReviewButton reviewId={own._id} productId={productId} onDeleted={refreshPage} />
              </div>
            </div>
            <Stars value={own.rating} className="mt-1" />
            <p className="mt-2 text-sm">{own.comment}</p>
          </div>
        ) : own?.status === "removed" ? (
          <p className="text-sm text-muted-foreground">
            Your review was removed by a moderator: {own.moderationReason}
          </p>
        ) : user.role === "buyer" ? (
          <p className="text-sm text-muted-foreground">Buy this product to leave a review.</p>
        ) : null}
      </div>

      <ul className="mt-6 divide-y">
        {reviews.isLoading &&
          Array.from({ length: 2 }).map((_, i) => (
            <li key={i} className="py-5">
              <Skeleton className="h-16" />
            </li>
          ))}
        {!reviews.isLoading && items.length === 0 && (
          <li className="py-6 text-sm text-muted-foreground">No reviews yet. Buyers can review after purchasing.</li>
        )}
        {items.map((review) => (
          <li key={review._id} className="flex gap-4 py-5">
            <Avatar className="size-10">
              <AvatarImage src={review.buyer.image ?? undefined} alt={review.buyer.name} />
              <AvatarFallback>{review.buyer.name.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <p className="font-semibold">{review.buyer.name}</p>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-teal">
                  <BadgeCheck className="size-3.5" /> Verified purchase
                </span>
                <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</span>
              </div>
              <Stars value={review.rating} className="mt-1" />
              <p className="mt-2 text-sm leading-relaxed">{review.comment}</p>
            </div>
          </li>
        ))}
      </ul>

      {reviews.hasNextPage && (
        <Button variant="outline" onClick={() => reviews.fetchNextPage()} disabled={reviews.isFetchingNextPage}>
          {reviews.isFetchingNextPage ? "Loading..." : "Load more reviews"}
        </Button>
      )}

      <ReviewDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        productId={productId}
        productName={productName}
        existing={own?.status === "published" ? own : null}
        onSaved={refreshPage}
      />
    </div>
  );
}