"use client";

import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import StatusBadge from "./StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import { displayOrderStatus } from "@/lib/order-status";
import type { OrderDetail } from "@/types/order";
import DownloadButton from "./DownloadButton";
type OrderDetailsDialogProps = {
  orderId: string | null;
  onClose: () => void;
};

export default function OrderDetailsDialog({ orderId, onClose }: OrderDetailsDialogProps) {
  const { data: order, isLoading } = useQuery({
    queryKey: ["my-order", orderId],
    queryFn: () => apiFetch<OrderDetail>(`/orders/my/${orderId}`, { auth: true }).then((res) => res.data),
    enabled: !!orderId,
  });

  return (
    <Dialog open={!!orderId} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Order details</DialogTitle>
          <DialogDescription>{order ? order.orderNumber : "Loading order..."}</DialogDescription>
        </DialogHeader>

        {isLoading || !order ? (
          <div className="space-y-3">
            <Skeleton className="h-16" />
            <Skeleton className="h-24" />
          </div>
        ) : (
          <div className="space-y-5 text-sm">
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={order.paymentStatus} />
              <StatusBadge status={displayOrderStatus(order)} />
              <span className="text-muted-foreground">Placed {formatDate(order.createdAt)}</span>
            </div>

            <ul className="divide-y rounded-xl border">
              {order.items.map((item) => (
                <li key={item.product} className="flex items-center gap-3 p-3">
                  <span className="relative aspect-[4/3] w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <Image src={item.thumbnail} alt="" fill sizes="56px" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1 truncate font-medium">{item.name}</span>
                  <span className="font-semibold">{formatPrice(item.price)}</span>
                  {order.paymentStatus === "paid" && <DownloadButton productId={item.product} />}
                </li>
              ))}
            </ul>

            <dl className="space-y-2">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd>{formatPrice(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Discount</dt>
                <dd className="text-teal">-{formatPrice(order.discount)}</dd>
              </div>
              <div className="flex justify-between border-t pt-2 font-semibold">
                <dt>Total</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
            </dl>

            <div className="rounded-xl bg-muted/60 p-4">
              <h3 className="font-semibold">Transaction</h3>
              {order.payment ? (
                <dl className="mt-3 space-y-2">
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Transaction ID</dt>
                    <dd className="truncate font-mono text-xs">{order.payment.transactionId}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Gateway</dt>
                    <dd className="capitalize">{order.payment.gateway}</dd>
                  </div>
                  {order.payment.gatewayDetails?.cardBrand && (
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Method</dt>
                      <dd className="capitalize">{order.payment.gatewayDetails.cardBrand} card</dd>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Verified</dt>
                    <dd>{formatDate(order.payment.validatedAt)}</dd>
                  </div>
                </dl>
              ) : (
                <p className="mt-2 text-muted-foreground">No payment was completed for this order.</p>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}