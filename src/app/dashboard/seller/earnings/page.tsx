"use client";

import { useQuery } from "@tanstack/react-query";
import { BadgeDollarSign, Landmark, Percent } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import PageHeader from "@/components/dashboard/PageHeader";
import StatCard from "@/components/dashboard/StatCard";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { SellerEarnings } from "@/types/stats";

export default function SellerEarningsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["seller-earnings"],
    queryFn: () => apiFetch<SellerEarnings>("/stats/seller/earnings", { auth: true }).then((res) => res.data),
  });

  return (
    <>
      <PageHeader
        title="Earnings"
        description="Calculated from verified, paid orders. Payouts aren't automated yet."
      />

      {isLoading || !data ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Gross sales" value={data.grossSales} icon={Landmark} kind="currency" tone="ink" hint={`${data.totalSales} items sold`} />
            <StatCard label="Platform commission" value={data.commission} icon={Percent} kind="currency" hint="10% of each sale" />
            <StatCard label="Net earnings" value={data.netEarnings} icon={BadgeDollarSign} kind="currency" tone="teal" hint="Your 90% share" />
          </div>

          <h2 className="mb-4 mt-10 text-lg font-semibold">Earnings history</h2>
          <div className="overflow-hidden rounded-2xl border bg-card">
            {data.history.length === 0 ? (
              <p className="p-10 text-center text-muted-foreground">No paid sales yet.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Month</TableHead>
                    <TableHead className="text-right">Items sold</TableHead>
                    <TableHead className="text-right">Gross</TableHead>
                    <TableHead className="text-right">Commission</TableHead>
                    <TableHead className="text-right">Net</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.history.map((row) => (
                    <TableRow key={row.month}>
                      <TableCell className="font-medium">{row.month}</TableCell>
                      <TableCell className="text-right">{row.sales}</TableCell>
                      <TableCell className="text-right">{formatPrice(row.gross)}</TableCell>
                      <TableCell className="text-right text-muted-foreground">-{formatPrice(row.commission)}</TableCell>
                      <TableCell className="text-right font-semibold text-teal">{formatPrice(row.net)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </>
      )}
    </>
  );
}