"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { CircleCheck, Download, RefreshCw, ShieldCheck, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import WishlistButton from "@/components/product/WishlistButton";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useMounted } from "@/hooks/useMounted";
import { useCart } from "@/store/cart";
import { apiFetch } from "@/lib/api";
import { discountPercent, formatPrice } from "@/lib/format";
import CompareToggle from "@/components/product/CompareToggle";

import type { ProductDetail } from "@/types/product";
import type { ReviewEligibility } from "@/types/review";

const perks = [
  { icon: Download, text: "Instant download after payment" },
  { icon: ShieldCheck, text: "Secure checkout with Stripe" },
  { icon: RefreshCw, text: "Free updates from the creator" },
];

export default function PurchaseCard({ product }: { product: ProductDetail }) {
  const router = useRouter();
  const mounted = useMounted();
  const { user } = useCurrentUser();
  const addItem = useCart((state) => state.add);
  const inCart = useCart((state) => state.items.some((i) => i.productId === product._id));

  // reuses the review eligibility check, which already knows if this buyer paid for the product
  const { data: ownership } = useQuery({
    queryKey: ["review-eligibility", product._id],
    queryFn: () =>
      apiFetch<ReviewEligibility>(`/reviews/eligibility/${product._id}`, { auth: true }).then((r) => r.data),
    enabled: user?.role === "buyer",
  });

  const off = discountPercent(product.price, product.discountPrice);
  const isOwner = user?.id === product.seller._id;
  const blockedRole = user && user.role !== "buyer";

  // guests go to login and come straight back to this product
  const ensureBuyer = () => {
    if (!user) {
      toast.info("Log in to buy this product");
      router.push(`/login?redirect=${encodeURIComponent(`/products/${product.slug}`)}`);
      return false;
    }
    return true;
  };

  const cartItem = {
    productId: product._id,
    slug: product.slug,
    name: product.name,
    thumbnail: product.thumbnail,
    price: product.price,
    finalPrice: product.finalPrice,
    sellerName: product.seller.name,
  };

  const handleAddToCart = () => {
    if (!ensureBuyer()) return;
    const added = addItem(cartItem);
    if (added) {
      toast.success("Added to your cart", {
        action: { label: "View cart", onClick: () => router.push("/checkout") },
      });
    } else {
      toast.info("It's already in your cart");
    }
  };

  const handleBuyNow = () => {
    if (!ensureBuyer()) return;
    addItem(cartItem);
    router.push("/checkout");
  };

  return (
    <div className="rounded-3xl border bg-card p-6 shadow-sm">
      <div className="flex flex-wrap items-baseline gap-3">
        <span className="font-heading text-4xl font-bold text-ink">{formatPrice(product.finalPrice)}</span>
        {off > 0 && (
          <>
            <span className="text-lg text-muted-foreground line-through">{formatPrice(product.price)}</span>
            <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
              Save {off}%
            </span>
          </>
        )}
      </div>

      {ownership?.hasPurchased ? (
        <div className="mt-5 rounded-xl bg-teal/10 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-teal">
            <CircleCheck className="size-4" /> You own this product
          </p>
          <Button asChild className="mt-3 w-full">
            <Link href="/dashboard/buyer/purchases">Go to downloads</Link>
          </Button>
        </div>
      ) : isOwner ? (
        <p className="mt-5 rounded-xl bg-muted p-4 text-sm text-muted-foreground">
          This is your own product, so you can&apos;t buy it.
        </p>
      ) : blockedRole ? (
        <p className="mt-5 rounded-xl bg-muted p-4 text-sm text-muted-foreground">
          Purchases are only available on buyer accounts. You&apos;re signed in as{" "}
          <span className="font-medium capitalize text-ink">{user.role}</span>.
        </p>
      ) : (
        <div className="mt-5 grid gap-3">
          <Button size="lg" onClick={handleBuyNow}>
            Buy now
          </Button>
          <Button size="lg" variant="outline" onClick={handleAddToCart} disabled={mounted && inCart}>
            <ShoppingBag />
            {mounted && inCart ? "In your cart" : "Add to cart"}
          </Button>
          <WishlistButton productId={product._id} variant="full" />
        </div>
      )}
      <CompareToggle product={product} variant="full" className="mt-3" />
      <ul className="mt-6 space-y-2.5 border-t pt-5">
        {perks.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-2.5 text-sm text-muted-foreground">
            <Icon className="size-4 text-teal" />
            {text}
          </li>
        ))}
      </ul>
    </div>
  );
}