import type { Metadata } from "next";
import { Suspense } from "react";
import PaymentSuccessView from "@/components/payment/PaymentSuccessView";

export const metadata: Metadata = { title: "Payment successful" };

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={null}>
      <PaymentSuccessView />
    </Suspense>
  );
}