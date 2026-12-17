"use client";

import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { BadgeDollarSign, CircleCheck, Clock, FolderKanban, Receipt, Star, XCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/dashboard/PageHeader";
import StatCard from "@/components/dashboard/StatCard";
import ChartCard from "@/components/dashboard/ChartCard";
import { CountBarChart, MoneyAreaChart } from "@/components/dashboard/charts";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { SellerStats } from "@/types/stats";

export default function SellerOverviewPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["seller-stats"],
    queryFn: () => apiFetch<SellerStats>("/stats/seller", { auth: true }).then((res) => res.data),
  });

  if (isLoading || !data) {
    return (
      <>
        <PageHeader title="Overview" description="How your store is doing." />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Overview" description="How your store is doing, from live sales data." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total products" value={data.products.total} icon={FolderKanban} tone="ink" />
        <StatCard label="Approved" value={data.products.approved} icon={CircleCheck} tone="teal" />
        <StatCard label="Pending review" value={data.products.pending} icon={Clock} tone="gold" />
        <StatCard label="Rejected" value={data.products.rejected} icon={XCircle} />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total sales" value={data.totalSales} icon={Receipt} hint={`${formatPrice(data.grossSales)} gross`} />
        <StatCard
          label="Estimated earnings"
          value={data.estimatedEarnings}
          icon={BadgeDollarSign}
          kind="currency"
          tone="teal"
          hint="After the 10% platform fee"
        />
        <StatCard
          label="Average rating"
          value={data.averageRating}
          icon={Star}
          kind="rating"
          tone="gold"
          hint={data.averageRating ? "Weighted by review count" : "No reviews yet"}
        />
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <ChartCard title="Monthly sales" description="Items sold, last 6 months">
          <CountBarChart data={data.monthly} xKey="month" yKey="sales" />
        </ChartCard>
        <ChartCard title="Monthly earnings" description="Your 90% share, last 6 months">
          <MoneyAreaChart data={data.monthly} xKey="month" yKey="earnings" />
        </ChartCard>
      </div>

      <section className="mt-8 rounded-2xl border bg-card p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Best-selling products</h2>
          <Link href="/dashboard/seller/sales" className="text-sm font-medium text-primary hover:underline">
            All sales
          </Link>
        </div>
        {data.bestSellers.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">Your best sellers will show up here after your first sale.</p>
        ) : (
          <ol className="mt-4 divide-y">
            {data.bestSellers.map((item, i) => (
              <li key={item._id} className="flex items-center gap-4 py-3 text-sm">
                <span className="w-5 font-heading font-bold text-muted-foreground">{i + 1}</span>
                <span className="relative aspect-[4/3] w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                  <Image src={item.thumbnail} alt="" fill sizes="56px" className="object-cover" />
                </span>
                <span className="min-w-0 flex-1 truncate font-medium">{item.name}</span>
                <span className="text-muted-foreground">{item.sales} sold</span>
                <span className="w-20 text-right font-semibold">{formatPrice(item.revenue)}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}