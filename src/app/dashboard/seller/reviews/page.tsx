"use client";

import { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PageHeader from "@/components/dashboard/PageHeader";
import Pagination from "@/components/explore/Pagination";
import { Stars } from "@/components/reviews/Stars";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { SellerReview } from "@/types/review";
import type { SellerProductRow } from "@/types/seller-product";

const ALL = "all";

export default function SellerReviewsPage() {
  const [product, setProduct] = useState(ALL);
  const [rating, setRating] = useState(ALL);
  const [page, setPage] = useState(1);

  const { data: products = [] } = useQuery({
    queryKey: ["seller-products", "all-for-filter"],
    queryFn: () => apiFetch<SellerProductRow[]>("/products/seller/mine?limit=50", { auth: true }).then((r) => r.data),
  });

  const params = new URLSearchParams({ page: String(page), limit: "10" });
  if (product !== ALL) params.set("product", product);
  if (rating !== ALL) params.set("rating", rating);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["seller-reviews", product, rating, page],
    queryFn: () => apiFetch<SellerReview[]>(`/reviews/seller?${params}`, { auth: true }),
    placeholderData: keepPreviousData,
  });

  const reviews = data?.data ?? [];

  return (
    <>
      <PageHeader title="Reviews" description="What buyers say about your products. Reviews can't be edited by sellers." />

      <div className="mb-6 flex flex-wrap gap-3">
        <Select value={product} onValueChange={(value) => { setProduct(value); setPage(1); }}>
          <SelectTrigger className="w-64" aria-label="Filter by product">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All products</SelectItem>
            {products.map((item) => (
              <SelectItem key={item._id} value={item._id}>
                {item.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={rating} onValueChange={(value) => { setRating(value); setPage(1); }}>
          <SelectTrigger className="w-40" aria-label="Filter by rating">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All ratings</SelectItem>
            {[5, 4, 3, 2, 1].map((stars) => (
              <SelectItem key={stars} value={String(stars)}>
                {stars} {stars === 1 ? "star" : "stars"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <Skeleton className="h-40 rounded-2xl" />
      ) : reviews.length === 0 ? (
        <p className="rounded-2xl border border-dashed bg-card p-10 text-center text-muted-foreground">
          No reviews match these filters yet.
        </p>
      ) : (
        <div className={`space-y-4 ${isFetching ? "opacity-60" : ""}`}>
          {reviews.map((review) => (
            <article key={review._id} className="flex gap-4 rounded-2xl border bg-card p-5">
              <Avatar className="size-10">
                <AvatarImage src={review.buyer?.image ?? undefined} alt={review.buyer?.name} />
                <AvatarFallback>{review.buyer?.name.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <p className="font-semibold">{review.buyer?.name}</p>
                  <span className="text-xs text-muted-foreground">on</span>
                  <Link href={`/products/${review.product.slug}`} className="text-sm font-medium text-primary hover:underline">
                    {review.product.name}
                  </Link>
                  <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</span>
                </div>
                <Stars value={review.rating} className="mt-1" />
                <p className="mt-2 text-sm leading-relaxed">{review.comment}</p>
              </div>
            </article>
          ))}
        </div>
      )}

      {data?.meta && (
        <div className="mt-6">
          <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onPageChange={setPage} />
        </div>
      )}
    </>
  );
}