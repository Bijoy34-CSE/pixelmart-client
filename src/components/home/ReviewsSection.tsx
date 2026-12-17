import Link from "next/link";
import { MessageSquareQuote, Star } from "lucide-react";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";
import { formatDate } from "@/lib/format";
import type { PublicReview } from "@/types/home";

export default function ReviewsSection({ reviews }: { reviews: PublicReview[] }) {
  return (
    <section className="bg-sand/60 py-20">
      <div className="page-container">
        <SectionHeading
          eyebrow="Customer reviews"
          title="What buyers are saying"
          description="Every review comes from someone who bought the product."
        />

        {reviews.length === 0 ? (
          <div className="mt-10 flex items-center gap-4 rounded-3xl border border-dashed bg-card p-8 text-muted-foreground">
            <MessageSquareQuote className="size-8 shrink-0 text-primary" />
            <p>Reviews from verified buyers will show up here as soon as the first ones come in.</p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {reviews.map((review, i) => (
              <Reveal key={review._id} delay={i * 0.06}>
                <figure className="flex h-full flex-col rounded-3xl border bg-card p-6">
                  <div className="flex gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, star) => (
                      <Star
                        key={star}
                        className={
                          star < review.rating ? "size-4 fill-chart-4 text-chart-4" : "size-4 text-border"
                        }
                      />
                    ))}
                  </div>
                  <blockquote className="mt-4 flex-1 text-sm leading-relaxed">“{review.comment}”</blockquote>
                  <figcaption className="mt-5 border-t pt-4 text-sm">
                    <p className="font-semibold">{review.buyer.name}</p>
                    <p className="text-muted-foreground">
                      on{" "}
                      <Link href={`/products/${review.product.slug}`} className="text-primary hover:underline">
                        {review.product.name}
                      </Link>{" "}
                      · {formatDate(review.createdAt)}
                    </p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}