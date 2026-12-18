"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BadgeDollarSign,
  ClipboardCheck,
  Landmark,
  Package,
  Receipt,
  Store,
  Users,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/dashboard/PageHeader";
import StatCard from "@/components/dashboard/StatCard";
import ChartCard from "@/components/dashboard/ChartCard";
import { CountBarChart, HorizontalBarChart, MoneyAreaChart } from "@/components/dashboard/charts";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { AdminStats } from "@/types/stats";

export default function AdminOverviewPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => apiFetch<AdminStats>("/stats/admin", { auth: true }).then((res) => res.data),
  });

  if (isLoading || !data) {
    return (
      <>
        <PageHeader title="Overview" description="The whole marketplace at a glance." />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      </>
    );
  }

  const pendingTotal = data.pendingApprovals.products + data.pendingApprovals.sellers;

  return (
    <>
      <PageHeader title="Overview" description="The whole marketplace at a glance, from live data." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total users"
          value={data.users.total}
          icon={Users}
          tone="ink"
          hint={`${data.users.buyers} buyers · ${data.users.admins} admins`}
        />
        <StatCard label="Sellers" value={data.users.sellers} icon={Store} tone="teal" />
        <StatCard
          label="Products"
          value={data.products.total}
          icon={Package}
          hint={`${data.products.approved} live · ${data.products.pending} pending`}
        />
        <StatCard
          label="Pending approvals"
          value={pendingTotal}
          icon={ClipboardCheck}
          tone="gold"
          hint={`${data.pendingApprovals.products} product${data.pendingApprovals.products === 1 ? "" : "s"} · ${data.pendingApprovals.sellers} seller${data.pendingApprovals.sellers === 1 ? "" : "s"}`}
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Orders"
          value={data.orders.total}
          icon={Receipt}
          hint={`${data.orders.paid} paid through Stripe`}
        />
        <StatCard
          label="Gross revenue"
          value={data.grossRevenue}
          icon={BadgeDollarSign}
          kind="currency"
          tone="teal"
          hint="Verified payments only"
        />
        <StatCard
          label="Platform earnings"
          value={data.platformEarnings}
          icon={Landmark}
          kind="currency"
          tone="gold"
          hint="10% commission on every sale"
        />
      </div>

      {pendingTotal > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-chart-4/40 bg-chart-4/10 px-5 py-4 text-sm">
          <span className="font-medium text-ink">Waiting on you:</span>
          {data.pendingApprovals.products > 0 && (
            <Link
              href="/dashboard/admin/products?status=pending"
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
            >
              {data.pendingApprovals.products} product{data.pendingApprovals.products === 1 ? "" : "s"} to review
              <ArrowRight className="size-3.5" />
            </Link>
          )}
          {data.pendingApprovals.sellers > 0 && (
            <Link
              href="/dashboard/admin/seller-applications"
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
            >
              {data.pendingApprovals.sellers} seller application{data.pendingApprovals.sellers === 1 ? "" : "s"}
              <ArrowRight className="size-3.5" />
            </Link>
          )}
        </div>
      )}

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <ChartCard title="Monthly revenue" description={`Paid orders, last 6 months · ${formatPrice(data.grossRevenue)} all time`}>
          <MoneyAreaChart data={data.monthlySales} xKey="month" yKey="revenue" />
        </ChartCard>
        <ChartCard title="Monthly orders" description="Paid orders, last 6 months">
          <CountBarChart data={data.monthlySales} xKey="month" yKey="orders" unit={["order", "orders"]} />
        </ChartCard>
        <ChartCard title="New registrations" description="Accounts created, last 6 months">
          <CountBarChart
            data={data.registrations}
            xKey="month"
            yKey="users"
            unit={["user", "users"]}
            color="var(--color-chart-3)"
          />
        </ChartCard>
        <ChartCard title="Products by category" description="Live (approved) products only">
          {data.categories.length === 0 ? (
            <p className="text-sm text-muted-foreground">No approved products yet.</p>
          ) : (
            <HorizontalBarChart data={data.categories} xKey="name" yKey="count" unit={["product", "products"]} />
          )}
        </ChartCard>
      </div>
    </>
  );
}