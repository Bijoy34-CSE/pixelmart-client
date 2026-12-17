"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CircleCheck, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import PixelLoader from "@/components/shared/PixelLoader";
import StatusCard from "./StatusCard";
import { useCart } from "@/store/cart";
import { apiFetch, ApiError } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { PaidOrder } from "@/types/order";

export default function PaymentSuccessView() {
  const router = useRouter();
  const sessionId = useSearchParams().get("session_id");
  const clearCart = useCart((state) => state.clear);

  const [order, setOrder] = useState<PaidOrder | null>(null);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false); // react strict mode runs effects twice in dev

  useEffect(() => {
    if (!sessionId) {
      setError("This page needs a payment session to check.");
      return;
    }
    if (started.current) return;
    started.current = true;

    apiFetch<PaidOrder>("/payments/verify", { method: "POST", auth: true, body: { sessionId } })
      .then((res) => {
        if (res.data.paymentStatus === "paid") {
          setOrder(res.data);
          clearCart();
        } else {
          router.replace("/payment/failed");
        }
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "We couldn't confirm your payment"));
  }, [sessionId, router, clearCart]);

  if (error) {
    return (
      <StatusCard
        tone="warning"
        icon={<TriangleAlert className="size-8" />}
        title="We couldn't confirm this payment"
        description={`${error} If you were charged, the order will still appear in your purchases shortly.`}
      >
        <div className="flex justify-center gap-3">
          <Button asChild>
            <Link href="/dashboard/buyer/purchases">My purchases</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/contact">Contact support</Link>
          </Button>
        </div>
      </StatusCard>
    );
  }

  if (!order) {
    return (
      <div className="grid min-h-[70vh] place-items-center">
        <PixelLoader label="Confirming your payment" />
      </div>
    );
  }

  return (
    <StatusCard
      tone="success"
      icon={<CircleCheck className="size-8" />}
      title="Payment successful"
      description={`Order ${order.orderNumber} is confirmed. Your files are ready to download.`}
    >
      <ul className="divide-y rounded-2xl border text-left text-sm">
        {order.items.map((item) => (
          <li key={item.product} className="flex justify-between gap-4 p-4">
            <span className="truncate">{item.name}</span>
            <span className="font-medium">{formatPrice(item.price)}</span>
          </li>
        ))}
        <li className="flex justify-between p-4 font-semibold">
          <span>Total paid</span>
          <span>{formatPrice(order.total)}</span>
        </li>
      </ul>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/dashboard/buyer/purchases">Go to my downloads</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/explore">Keep browsing</Link>
        </Button>
      </div>
    </StatusCard>
  );
}