"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import Pagination from "@/components/explore/Pagination";
import CopyText from "@/components/admin/CopyText";
import { FilterSelect, SearchInput, TableCard, Toolbar, td, th } from "@/components/admin/TableToolbar";
import { apiFetch } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import type { AdminPaymentRow } from "@/types/admin";

export default function AdminPaymentsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const params = new URLSearchParams({ page: String(page), limit: "10" });
  if (search) params.set("search", search);
  if (status) params.set("status", status);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["admin-payments", search, status, page],
    queryFn: () => apiFetch<AdminPaymentRow[]>(`/payments/admin?${params}`, { auth: true }),
    placeholderData: keepPreviousData,
  });

  const resetTo = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    setPage(1);
  };

  const payments = data?.data ?? [];
  const meta = data?.meta;
  const pageTotal = payments.filter((p) => p.status === "succeeded").reduce((sum, p) => sum + p.amount, 0);

  return (
    <>
      <PageHeader
        title="Payments"
        description="Stripe payments verified by the server. Card numbers are never stored."
      />

      <Toolbar>
        <SearchInput value={search} onChange={resetTo(setSearch)} placeholder="Search transaction ID" />
        <FilterSelect
          label="Any status"
          value={status}
          onChange={resetTo(setStatus)}
          options={[
            { value: "succeeded", label: "Succeeded" },
            { value: "failed", label: "Failed" },
          ]}
        />
        {meta && (
          <p className="text-sm text-muted-foreground sm:ml-auto">
            {meta.total} {meta.total === 1 ? "payment" : "payments"} · {formatPrice(pageTotal)} on this page
          </p>
        )}
      </Toolbar>

      {isLoading ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : payments.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card px-6 py-16 text-center text-sm text-muted-foreground">
          No payments match these filters.
        </div>
      ) : (
        <TableCard className={isFetching ? "opacity-70 transition-opacity" : "transition-opacity"}>
          <thead className="border-b bg-muted/40">
            <tr>
              <th className={th}>Transaction</th>
              <th className={th}>Order</th>
              <th className={th}>Buyer</th>
              <th className={th}>Method</th>
              <th className={th}>Amount</th>
              <th className={th}>Status</th>
              <th className={th}>Verified</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {payments.map((payment) => (
              <tr key={payment._id} className="hover:bg-muted/30">
                <td className={`${td} max-w-56`}>
                  <CopyText value={payment.transactionId} />
                  <p className="text-xs text-muted-foreground capitalize">{payment.gateway}</p>
                </td>
                <td className={td}>
                  <span className="font-mono text-xs">{payment.order?.orderNumber ?? "—"}</span>
                </td>
                <td className={td}>
                  <p className="text-ink">{payment.buyer?.name ?? "—"}</p>
                  <p className="text-xs text-muted-foreground">{payment.buyer?.email}</p>
                </td>
                <td className={`${td} capitalize`}>
                  {[payment.gatewayDetails?.cardBrand, payment.gatewayDetails?.paymentMethod].filter(Boolean).join(" · ") ||
                    "—"}
                </td>
                <td className={`${td} font-medium`}>{formatPrice(payment.amount)}</td>
                <td className={td}>
                  <StatusBadge status={payment.status} />
                </td>
                <td className={`${td} text-muted-foreground`}>
                  {payment.validatedAt ?? payment.createdAt ? formatDate((payment.validatedAt ?? payment.createdAt)!) : "—"}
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
    </>
  );
}