"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import Pagination from "@/components/explore/Pagination";
import AdminOrderDialog, { orderDisplayStatus } from "@/components/admin/AdminOrderDialog";
import { FilterSelect, SearchInput, TableCard, Toolbar, td, th } from "@/components/admin/TableToolbar";
import { apiFetch } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import type { AdminOrderRow } from "@/types/admin";

const STATUSES = ["pending", "completed", "cancelled", "failed"];

export default function AdminOrdersPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);

  const params = new URLSearchParams({ page: String(page), limit: "10" });
  if (search) params.set("search", search);
  if (status) params.set("status", status);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["admin-orders", search, status, page],
    queryFn: () => apiFetch<AdminOrderRow[]>(`/orders/admin?${params}`, { auth: true }),
    placeholderData: keepPreviousData,
  });

  const resetTo = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    setPage(1);
  };

  const orders = data?.data ?? [];
  const meta = data?.meta;

  return (
    <>
      <PageHeader title="Orders" description="Every order on PixelMart. Payment status comes from Stripe only." />

      <Toolbar>
        <SearchInput value={search} onChange={resetTo(setSearch)} placeholder="Order ID or buyer email" />
        <FilterSelect
          label="Any status"
          value={status}
          onChange={resetTo(setStatus)}
          options={STATUSES.map((s) => ({ value: s, label: s[0].toUpperCase() + s.slice(1) }))}
        />
        {meta && (
          <p className="text-sm text-muted-foreground sm:ml-auto">
            {meta.total} {meta.total === 1 ? "order" : "orders"}
          </p>
        )}
      </Toolbar>

      {isLoading ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card px-6 py-16 text-center text-sm text-muted-foreground">
          No orders match these filters.
        </div>
      ) : (
        <TableCard className={isFetching ? "opacity-70 transition-opacity" : "transition-opacity"}>
          <thead className="border-b bg-muted/40">
            <tr>
              <th className={th}>Order</th>
              <th className={th}>Buyer</th>
              <th className={th}>Items</th>
              <th className={th}>Total</th>
              <th className={th}>Payment</th>
              <th className={th}>Status</th>
              <th className={`${th} text-right`}>Details</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {orders.map((order) => (
              <tr key={order._id} className="hover:bg-muted/30">
                <td className={td}>
                  <p className="font-mono text-xs text-ink">{order.orderNumber}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</p>
                </td>
                <td className={td}>
                  <p className="text-ink">{order.buyer?.name ?? "—"}</p>
                  <p className="text-xs text-muted-foreground">{order.buyer?.email}</p>
                </td>
                <td className={td}>
                  <p className="line-clamp-1 max-w-52 text-ink">{order.items[0]?.name}</p>
                  {order.items.length > 1 && (
                    <p className="text-xs text-muted-foreground">+{order.items.length - 1} more</p>
                  )}
                </td>
                <td className={`${td} font-medium`}>{formatPrice(order.total)}</td>
                <td className={td}>
                  <StatusBadge status={order.paymentStatus} />
                </td>
                <td className={td}>
                  <StatusBadge status={orderDisplayStatus(order)} />
                </td>
                <td className={`${td} text-right`}>
                  <Button size="sm" variant="ghost" onClick={() => setOpenId(order._id)}>
                    <Eye /> View
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      )}

      {meta && (
        <div className="mt-6">
          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
        </div>
      )}

      <AdminOrderDialog orderId={openId} onOpenChange={(open) => !open && setOpenId(null)} />
    </>
  );
}