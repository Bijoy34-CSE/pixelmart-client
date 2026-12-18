"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import RatingBadge from "@/components/shared/RatingBadge";
import WishlistButton from "@/components/product/WishlistButton";
import { discountPercent, formatPrice } from "@/lib/format";
import CompareToggle from "@/components/product/CompareToggle";
import VerifiedBadge from "@/components/shared/VerifiedBadge";
import { isVerifiedSeller } from "@/lib/verification";

import type { ProductCardData } from "@/types/product";

type ProductCardProps = {
  product: ProductCardData;
  /** the wishlist page shows its own remove button in this corner */
  showWishlist?: boolean;
};

export default function ProductCard({ product, showWishlist = true }: ProductCardProps) {
  const href = `/products/${product.slug}`;
  const off = discountPercent(product.price, product.discountPrice);

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="relative">
        <Link href={href} className="relative block aspect-[4/3] overflow-hidden bg-muted">
          <Image
            src={product.thumbnail}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          {off > 0 && (
            <span className="absolute left-3 top-3 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">
              -{off}%
            </span>
          )}
        </Link>
        {/* sits next to the link, not inside it, so a click saves instead of opening the product */}
        <div className="absolute right-3 top-3 z-10 flex flex-col gap-2">
          {showWishlist && <WishlistButton productId={product._id} />}
          <CompareToggle product={product} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-teal">{product.category.name}</span>
          <span className="rounded-md bg-muted px-2 py-0.5 text-muted-foreground">{product.fileType}</span>
        </div>

        <h3 className="mt-2 line-clamp-2 min-h-[2.75rem] text-base font-semibold leading-snug">
          <Link href={href} className="hover:text-primary">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
          <span className="truncate">by {product.seller.name}</span>
          {isVerifiedSeller(product.seller) && <VerifiedBadge />}
        </p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-ink">{formatPrice(product.finalPrice)}</span>
            {off > 0 && (
              <span className="text-sm text-muted-foreground line-through">{formatPrice(product.price)}</span>
            )}
          </div>
          <RatingBadge value={product.averageRating} count={product.reviewCount} />
        </div>

        <Button asChild variant="outline" className="mt-4 w-full">
          <Link href={href}>View details</Link>
        </Button>
      </div>
    </motion.article>
  );
}