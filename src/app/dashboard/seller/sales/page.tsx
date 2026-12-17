"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import PageHeader from "@/components/dashboard/PageHeader";
import Pagination from "@/components/explore/Pagination";
import { apiFetch } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import type { SaleRow } from "@/types/stats";

export default function SellerSalesPage() {
  const [page, setPage] = useState(1);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["seller-sales", page],
    queryFn: () => apiFetch<SaleRow[]>(`/stats/seller/sales?page=${page}&limit=10`, { auth: true }),
    placeholderData: keepPreviousData,
  });

  const rows = data?.data ?? [];

  return (
    <>
      <PageHeader title="Sales" description="Every paid order item for your products. Platform commission is 10%." />

      <div className="overflow-hidden rounded-2xl border bg-card">
        {isLoading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-10" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <p className="p-10 text-center text-muted-foreground">No sales yet. They&apos;ll appear here as soon as someone buys.</p>
        ) : (
          <Table className={isFetching ? "opacity-60 transition-opacity" : undefined}>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Purchase date</TableHead>
                <TableHead className="text-right">Qty</TableHead>
                <TableHead className="text-right">Gross sale</TableHead>
                <TableHead className="text-right">Commission</TableHead>
                <TableHead className="text-right">Net earnings</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={`${row.orderId}-${row.productId}`}>
                  <TableCell className="font-mono text-xs">{row.orderNumber}</TableCell>
                  <TableCell className="max-w-[260px] truncate font-medium">{row.product}</TableCell>
                  <TableCell>{formatDate(row.purchaseDate)}</TableCell>
                  <TableCell className="text-right">{row.quantity}</TableCell>
                  <TableCell className="text-right">{formatPrice(row.gross)}</TableCell>
                  <TableCell className="text-right text-muted-foreground">-{formatPrice(row.commission)}</TableCell>
                  <TableCell className="text-right font-semibold text-teal">{formatPrice(row.net)}</TableCell>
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
    </>
  );
}