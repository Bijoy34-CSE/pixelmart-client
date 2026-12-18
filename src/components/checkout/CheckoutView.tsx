"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CreditCard, Loader2, ShoppingBag, Tag, Trash2, TriangleAlert, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PixelLoader from "@/components/shared/PixelLoader";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useMounted } from "@/hooks/useMounted";
import { useCart } from "@/store/cart";
import { apiFetch, ApiError } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { OrderPreview } from "@/types/order";

// the server now also splits discounts and reports the coupon it applied
type CheckoutPreview = Omit<OrderPreview, "items"> & {
  items: (OrderPreview["items"][number] & { couponDiscount?: number })[];
  productDiscount?: number;
  couponDiscount?: number;
  coupon?: { code: string; storeName?: string; type: "percent" | "fixed"; value: number; amount: number };
};

export default function CheckoutView() {
  const mounted = useMounted();
  const { user, isLoading } = useCurrentUser();
  const items = useCart((state) => state.items);
  const removeItem = useCart((state) => state.remove);

  const [preview, setPreview] = useState<CheckoutPreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [paying, setPaying] = useState(false);

  const [couponInput, setCouponInput] = useState("");
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  const productIds = useMemo(() => items.map((item) => item.productId), [items]);
  const idsKey = productIds.join(",");

  // the server prices the cart, so a stale price in localStorage can never be charged
  useEffect(() => {
    if (!mounted || isLoading || user?.role !== "buyer" || productIds.length === 0) {
      setPreview(null);
      return;
    }

    let cancelled = false;
    setLoadingPreview(true);
    setError(null);

    apiFetch<CheckoutPreview>("/orders/preview", {
      method: "POST",
      auth: true,
      body: { productIds, ...(appliedCode && { couponCode: appliedCode }) },
    })
      .then((res) => {
        if (cancelled) return;
        setPreview(res.data);
        if (appliedCode) setCouponError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        const message = err instanceof ApiError ? err.message : "We couldn't load your order summary";
        if (appliedCode) {
          // a bad code shouldn't block the cart: drop it, show why, and price again without it
          setCouponError(message);
          setAppliedCode(null);
          return;
        }
        setPreview(null);
        setError(message);
      })
      .finally(() => !cancelled && setLoadingPreview(false));

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, isLoading, user?.role, idsKey, appliedCode]);

  const applyCoupon = (event: React.FormEvent) => {
    event.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!/^[A-Z0-9]{4,20}$/.test(code)) {
      setCouponError("Codes are 4 to 20 letters or numbers");
      return;
    }
    setCouponError(null);
    setAppliedCode(code);
  };

  const removeCoupon = () => {
    setAppliedCode(null);
    setCouponInput("");
    setCouponError(null);
  };

  const handlePay = async () => {
    setPaying(true);
    try {
      const res = await apiFetch<{ url: string }>("/orders/checkout", {
        method: "POST",
        auth: true,
        body: { productIds, ...(appliedCode && { couponCode: appliedCode }) },
      });
      window.location.assign(res.data.url);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "We couldn't start the checkout");
      setPaying(false);
    }
  };

  if (!mounted || isLoading) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <PixelLoader label="Loading your cart" />
      </div>
    );
  }

  if (user && user.role !== "buyer") {
    return (
      <div className="page-container grid min-h-[60vh] place-items-center text-center">
        <div className="max-w-md">
          <h1 className="text-2xl font-bold">Checkout is for buyer accounts</h1>
          <p className="mt-2 text-muted-foreground">
            You&apos;re signed in as a <span className="capitalize">{user.role}</span>. Log in with a
            buyer account to purchase products.
          </p>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="page-container grid min-h-[60vh] place-items-center text-center">
        <div className="max-w-md">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
            <ShoppingBag className="size-7" />
          </span>
          <h1 className="mt-5 text-2xl font-bold">Your cart is empty</h1>
          <p className="mt-2 text-muted-foreground">Find something you like and it&apos;ll show up here.</p>
          <Button asChild className="mt-6">
            <Link href="/explore">Explore products</Link>
          </Button>
        </div>
      </div>
    );
  }

  const serverPrice = (productId: string) => preview?.items.find((i) => i.product === productId);
  const coupon = preview?.coupon;
  const productDiscount = preview?.productDiscount ?? (preview ? preview.discount - (coupon?.amount ?? 0) : 0);

  return (
    <div className="page-container py-12">
      <h1 className="text-3xl font-bold sm:text-4xl">Checkout</h1>
      <p className="mt-2 text-muted-foreground">
        {items.length} {items.length === 1 ? "item" : "items"} · digital delivery, no shipping
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <section className="space-y-4">
          {error && (
            <div className="flex gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
              <TriangleAlert className="size-5 shrink-0 text-destructive" />
              <p>{error} Remove the item below to continue.</p>
            </div>
          )}

          {items.map((item) => {
            const priced = serverPrice(item.productId);
            const price = priced?.price ?? item.finalPrice;
            const regular = priced?.unitPrice ?? item.price;
            const couponShare = priced?.couponDiscount ?? 0;

            return (
              <article key={item.productId} className="flex gap-4 rounded-2xl border bg-card p-4">
                <Link
                  href={`/products/${item.slug}`}
                  className="relative aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-xl bg-muted"
                >
                  <Image src={item.thumbnail} alt={item.name} fill sizes="112px" className="object-cover" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <Link href={`/products/${item.slug}`} className="truncate font-semibold hover:text-primary">
                    {item.name}
                  </Link>
                  <p className="text-sm text-muted-foreground">by {item.sellerName}</p>
                  {couponShare > 0 && coupon && (
                    <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-teal">
                      <Tag className="size-3" /> {coupon.code} saves you {formatPrice(couponShare)}
                    </p>
                  )}
                  <div className="mt-auto flex items-end justify-between pt-3">
                    <div className="flex items-baseline gap-2">
                      <span className="font-bold">{formatPrice(price)}</span>
                      {regular > price && (
                        <span className="text-sm text-muted-foreground line-through">{formatPrice(regular)}</span>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeItem(item.productId)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 /> Remove
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        <aside className="h-fit rounded-3xl border bg-card p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold">Order summary</h2>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="font-medium">{preview ? formatPrice(preview.subtotal) : "—"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Product discounts</dt>
              <dd className="font-medium text-teal">{preview ? `-${formatPrice(productDiscount)}` : "—"}</dd>
            </div>
            {coupon && (
              <div className="flex justify-between">
                <dt className="text-muted-foreground">
                  Coupon <span className="font-mono text-xs text-ink">{coupon.code}</span>
                </dt>
                <dd className="font-medium text-teal">-{formatPrice(coupon.amount)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t pt-3 text-base">
              <dt className="font-semibold">Total</dt>
              <dd className="font-heading text-xl font-bold">{preview ? formatPrice(preview.total) : "—"}</dd>
            </div>
          </dl>

          <div className="mt-5 border-t pt-5">
            {coupon ? (
              <div className="flex items-center justify-between gap-3 rounded-xl bg-teal/10 px-3 py-2.5 text-sm">
                <p className="min-w-0">
                  <span className="flex items-center gap-1.5 font-medium text-teal">
                    <Tag className="size-3.5" /> {coupon.code} applied
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {coupon.type === "percent" ? `${coupon.value}% off` : `${formatPrice(coupon.value)} off`}
                    {coupon.storeName && ` ${coupon.storeName}'s products`}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={removeCoupon}
                  aria-label="Remove coupon"
                  className="grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-card hover:text-ink"
                >
                  <X className="size-4" />
                </button>
              </div>
            ) : (
              <form onSubmit={applyCoupon} noValidate>
                <label htmlFor="coupon" className="text-sm font-medium text-ink">
                  Have a coupon?
                </label>
                <div className="mt-2 flex gap-2">
                  <Input
                    id="coupon"
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value.toUpperCase());
                      if (couponError) setCouponError(null);
                    }}
                    placeholder="e.g. NADIA20"
                    maxLength={20}
                    autoComplete="off"
                    className="font-mono uppercase"
                    aria-invalid={Boolean(couponError)}
                    aria-describedby={couponError ? "coupon-error" : undefined}
                  />
                  <Button type="submit" variant="outline" disabled={!couponInput.trim() || loadingPreview}>
                    {loadingPreview && appliedCode ? <Loader2 className="animate-spin" /> : "Apply"}
                  </Button>
                </div>
                {couponError && (
                  <p id="coupon-error" className="mt-2 text-xs text-destructive">
                    {couponError}
                  </p>
                )}
              </form>
            )}
          </div>

          <Button
            size="lg"
            className="mt-6 w-full"
            onClick={handlePay}
            disabled={!preview || loadingPreview || paying}
          >
            {paying || loadingPreview ? <Loader2 className="animate-spin" /> : <CreditCard />}
            {paying ? "Redirecting to Stripe..." : "Pay securely with Stripe"}
          </Button>

          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            You&apos;ll finish payment on Stripe&apos;s secure page. Test mode: use card{" "}
            <span className="font-mono text-ink">4242 4242 4242 4242</span>, any future date and any CVC.
          </p>
        </aside>
      </div>
    </div>
  );
}