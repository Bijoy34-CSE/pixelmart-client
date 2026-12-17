"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CircleSlash } from "lucide-react";
import { Button } from "@/components/ui/button";
import StatusCard from "./StatusCard";
import { apiFetch } from "@/lib/api";

export default function PaymentCancelledView() {
  const orderId = useSearchParams().get("order");
  const started = useRef(false);

  // close the pending order; the cart stays as it was so the buyer can try again
  useEffect(() => {
    if (!orderId || started.current) return;
    started.current = true;
    apiFetch(`/orders/${orderId}/cancel`, { method: "PATCH", auth: true }).catch(() => null);
  }, [orderId]);

  return (
    <StatusCard
      tone="warning"
      icon={<CircleSlash className="size-8" />}
      title="Payment cancelled"
      description="You left the Stripe page before paying, so nothing was charged. Your cart is still saved."
    >
      <div className="flex justify-center gap-3">
        <Button asChild>
          <Link href="/checkout">Back to checkout</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/explore">Keep browsing</Link>
        </Button>
      </div>
    </StatusCard>
  );
}