"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import OrderDetailsDialog from "@/components/dashboard/OrderDetailsDialog";
import LibrarySection from "@/components/dashboard/LibrarySection";
import Pagination from "@/components/explore/Pagination";
import { apiFetch } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import { displayOrderStatus } from "@/lib/order-status";
import type { OrderListItem } from "@/types/order";

export default function MyPurchasesPage() {
  const [page, setPage] = useState(1);
  const [openOrderId, setOpenOrderId] = useState<string | null>(null);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["my-orders", page],
    queryFn: () => apiFetch<OrderListItem[]>(`/orders/my?page=${page}&limit=8`, { auth: true }),
    placeholderData: keepPreviousData, // keep the old page visible while the next one loads
  });

  const orders = data?.data ?? [];

  return (
    <>
      <PageHeader
        title="My Purchases"
        description="Download what you own and see every order you've placed."
      />

      <LibrarySection />

      <h2 className="mb-4 text-lg font-semibold">Order history</h2>
      <div className="overflow-hidden rounded-2xl border bg-card">
        {isLoading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-10" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <p className="p-10 text-center text-muted-foreground">You haven&apos;t placed any orders yet.</p>
        ) : (
          <Table className={isFetching ? "opacity-60 transition-opacity" : undefined}>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Products</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order._id}>
                  <TableCell className="font-mono text-xs">{order.orderNumber}</TableCell>
                  <TableCell>{formatDate(order.createdAt)}</TableCell>
                  <TableCell className="max-w-[260px] truncate">
                    {order.items.map((item) => item.name).join(", ")}
                  </TableCell>
                  <TableCell className="font-semibold">{formatPrice(order.total)}</TableCell>
                  <TableCell>
                    <StatusBadge status={order.paymentStatus} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={displayOrderStatus(order)} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => setOpenOrderId(order._id)}>
                      <Eye /> View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {data?.meta && (
        <div className="mt-6">
          <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onPageChange={setPage} />
        </div>
      )}

      <OrderDetailsDialog orderId={openOrderId} onClose={() => setOpenOrderId(null)} />
    </>
  );
}