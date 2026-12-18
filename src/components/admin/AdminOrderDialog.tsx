"use client";

import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import StatusBadge from "@/components/dashboard/StatusBadge";
import CopyText from "@/components/admin/CopyText";
import { apiFetch } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import type { AdminOrderDetail } from "@/types/admin";

// a checkout session lives 30 minutes; an unpaid order older than that can't be paid anymore
export const orderDisplayStatus = (order: { orderStatus: string; createdAt: string }) =>
  order.orderStatus === "pending" && Date.now() - new Date(order.createdAt).getTime() > 30 * 60 * 1000
    ? "expired"
    : order.orderStatus;

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-1.5 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="min-w-0 text-right font-medium text-ink">{children}</span>
    </div>
  );
}

export default function AdminOrderDialog({
  orderId,
  onOpenChange,
}: {
  orderId: string | null;
  onOpenChange: (open: boolean) => void;
}) {
  const { data: order, isLoading } = useQuery({
    queryKey: ["admin-order", orderId],
    queryFn: () => apiFetch<AdminOrderDetail>(`/orders/admin/${orderId}`, { auth: true }).then((r) => r.data),
    enabled: Boolean(orderId),
  });

  return (
    <Dialog open={Boolean(orderId)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        {isLoading || !order ? (
          <div className="space-y-3">
            <DialogTitle className="sr-only">Loading order</DialogTitle>
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-32" />
            <Skeleton className="h-24" />
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="font-mono text-base">{order.orderNumber}</DialogTitle>
              <DialogDescription>
                Placed {formatDate(order.createdAt)} by {order.buyer?.name ?? "a deleted account"}
                {order.buyer && ` (${order.buyer.email})`}
              </DialogDescription>
            </DialogHeader>

            <div className="flex gap-2">
              <StatusBadge status={orderDisplayStatus(order)} />
              <StatusBadge status={order.paymentStatus} />
            </div>

            <ul className="divide-y rounded-xl border">
              {order.items.map((item) => (
                <li key={item.product} className="flex items-center gap-3 p-3 text-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.thumbnail} alt="" className="aspect-[4/3] w-12 shrink-0 rounded-md bg-muted object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-1 font-medium text-ink">{item.name}</span>
                    {item.lastDownloadedAt && (
                      <span className="text-xs text-muted-foreground">Downloaded {formatDate(item.lastDownloadedAt)}</span>
                    )}
                  </span>
                  <span className="text-right">
                    <span className="block font-medium">{formatPrice(item.price)}</span>
                    {item.price < item.unitPrice && (
                      <span className="text-xs text-muted-foreground line-through">{formatPrice(item.unitPrice)}</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>

            <div className="rounded-xl bg-muted/40 px-4 py-2">
              <Row label="Subtotal">{formatPrice(order.subtotal)}</Row>
              <Row label="Discount">-{formatPrice(order.discount)}</Row>
              <div className="border-t" />
              <Row label="Total">{formatPrice(order.total)}</Row>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-ink">Payment</h3>
              {order.payment ? (
                <div className="mt-2 rounded-xl border px-4 py-2">
                  <Row label="Transaction">
                    <CopyText value={order.payment.transactionId} />
                  </Row>
                  <Row label="Gateway">
                    <span className="capitalize">{order.payment.gateway}</span>
                  </Row>
                  <Row label="Method">
                    <span className="capitalize">
                      {[order.payment.gatewayDetails?.cardBrand, order.payment.gatewayDetails?.paymentMethod]
                        .filter(Boolean)
                        .join(" · ") || "—"}
                    </span>
                  </Row>
                  <Row label="Amount">{formatPrice(order.payment.amount)}</Row>
                  {order.payment.validatedAt && <Row label="Verified">{formatDate(order.payment.validatedAt)}</Row>}
                </div>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">
                  No payment recorded. Orders are only marked paid after Stripe confirms the payment.
                </p>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}