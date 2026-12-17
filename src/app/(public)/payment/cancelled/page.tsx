import type { Metadata } from "next";
import { Suspense } from "react";
import PaymentCancelledView from "@/components/payment/PaymentCancelledView";

export const metadata: Metadata = { title: "Payment cancelled" };

export default function PaymentCancelledPage() {
  return (
    <Suspense fallback={null}>
      <PaymentCancelledView />
    </Suspense>
  );
}