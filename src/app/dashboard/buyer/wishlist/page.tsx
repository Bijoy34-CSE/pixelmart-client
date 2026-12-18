"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { Heart, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/dashboard/PageHeader";
import ProductCard from "@/components/product/ProductCard";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { useWishlist } from "@/hooks/useWishlist";
import type { ProductCardData } from "@/types/product";

export default function WishlistPage() {
  const { userId, toggle } = useWishlist();

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["wishlist", userId],
    queryFn: () => apiFetch<ProductCardData[]>("/wishlist", { auth: true }).then((res) => res.data),
    enabled: Boolean(userId),
  });

  const total = products.reduce((sum, p) => sum + p.finalPrice, 0);

  return (
    <>
      <PageHeader title="Wishlist" description="Products you saved for later." />

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[4/5] rounded-2xl" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
            <Heart className="size-5" />
          </span>
          <h2 className="mt-4 font-heading text-lg font-semibold text-ink">Nothing saved yet</h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Tap the heart on any product to keep it here while you decide.
          </p>
          <Button asChild className="mt-6">
            <Link href="/explore">Explore products</Link>
          </Button>
        </div>
      ) : (
        <>
          <p className="mb-5 text-sm text-muted-foreground">
            {products.length} saved · {formatPrice(total)} total
          </p>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence initial={false}>
              {products.map((product) => (
                <motion.div
                  key={product._id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.2 }}
                  className="relative"
                >
            <ProductCard product={product} showWishlist={false} />
                  <button
                    type="button"
                    onClick={() => toggle(product._id)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="absolute top-3 right-3 z-10 grid size-8 place-items-center rounded-full bg-card/90 text-ink shadow-sm backdrop-blur transition hover:bg-destructive hover:text-white"
                  >
                    <X className="size-4" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </>
      )}
    </>
  );
}