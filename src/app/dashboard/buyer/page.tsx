"use client";

import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Download, MessageSquareText, Package, Wallet } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/dashboard/PageHeader";
import StatCard from "@/components/dashboard/StatCard";
import { apiFetch } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import type { BuyerStats } from "@/types/order";

export default function BuyerOverviewPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["buyer-stats"],
    queryFn: () => apiFetch<BuyerStats>("/stats/buyer", { auth: true }).then((res) => res.data),
  });

  return (
    <>
      <PageHeader title="Overview" description="Your purchases, downloads and reviews at a glance." />

      {isLoading || !data ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total purchases" value={data.totalPurchases} icon={Package} />
            <StatCard label="Total spent" value={data.totalSpent} icon={Wallet} kind="currency" tone="teal" />
            <StatCard label="Downloadable products" value={data.downloadableProducts} icon={Download} tone="ink" />
            <StatCard label="Reviews written" value={data.totalReviews} icon={MessageSquareText} tone="gold" />
          </div>

          <div className="mt-8 grid gap-6 xl:grid-cols-2">
            <section className="rounded-2xl border bg-card p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Recent purchases</h2>
                <Link href="/dashboard/buyer/purchases" className="text-sm font-medium text-primary hover:underline">
                  View all
                </Link>
              </div>
              {data.recentPurchases.length === 0 ? (
                <p className="mt-6 text-sm text-muted-foreground">
                  No purchases yet.{" "}
                  <Link href="/explore" className="text-primary hover:underline">
                    Browse products
                  </Link>
                </p>
              ) : (
                <ul className="mt-4 divide-y">
                  {data.recentPurchases.map((order) => (
                    <li key={order._id} className="flex items-center justify-between gap-4 py-3 text-sm">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{order.items.map((i) => i.name).join(", ")}</p>
                        <p className="text-xs text-muted-foreground">
                          {order.orderNumber} · {formatDate(order.paidAt)}
                        </p>
                      </div>
                      <span className="font-semibold">{formatPrice(order.total)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-2xl border bg-card p-6">
              <h2 className="text-lg font-semibold">Recently downloaded</h2>
              {data.recentDownloads.length === 0 ? (
                <p className="mt-6 text-sm text-muted-foreground">
                  Files you download from My Purchases will show up here.
                </p>
              ) : (
                <ul className="mt-4 divide-y">
                  {data.recentDownloads.map((item) => (
                    <li key={item.product} className="flex items-center gap-3 py-3 text-sm">
                      <span className="relative aspect-[4/3] w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                        <Image src={item.thumbnail} alt="" fill sizes="56px" className="object-cover" />
                      </span>
                      <span className="min-w-0 flex-1 truncate font-medium">{item.name}</span>
                      <span className="text-xs text-muted-foreground">{formatDate(item.lastDownloadedAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </>
  );
}