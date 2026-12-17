import type { Metadata } from "next";
import Link from "next/link";
import { CircleX } from "lucide-react";
import { Button } from "@/components/ui/button";
import StatusCard from "@/components/payment/StatusCard";

export const metadata: Metadata = { title: "Payment failed" };

export default function PaymentFailedPage() {
  return (
    <StatusCard
      tone="danger"
      icon={<CircleX className="size-8" />}
      title="Payment didn't go through"
      description="Stripe couldn't complete the payment, so your order wasn't placed and nothing was charged. Your cart is still saved."
    >
      <div className="flex justify-center gap-3">
        <Button asChild>
          <Link href="/checkout">Try again</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/contact">Contact support</Link>
        </Button>
      </div>
    </StatusCard>
  );
}