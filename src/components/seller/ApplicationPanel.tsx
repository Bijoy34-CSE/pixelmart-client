"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CircleCheck, Clock, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import SellerApplicationForm from "./SellerApplicationForm";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { MyApplication } from "@/types/seller";

export default function ApplicationPanel({ categories }: { categories: string[] }) {
  const { data, isLoading } = useQuery({
    queryKey: ["my-application"],
    queryFn: () => apiFetch<MyApplication>("/sellers/application/me", { auth: true }).then((res) => res.data),
  });

  if (isLoading || !data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10" />
        <Skeleton className="h-28" />
        <Skeleton className="h-10" />
      </div>
    );
  }

  const application = data.application;

  if (data.role === "seller" || application?.status === "approved") {
    return (
      <div className="text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-teal/15 text-teal">
          <CircleCheck className="size-7" />
        </span>
        <h3 className="mt-4 text-xl font-semibold">You&apos;re approved</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Your seller dashboard is ready. Add your first product and it&apos;ll go live after a quick review.
        </p>
        {/* /dashboard re-reads the role on the server, so it lands on the seller dashboard */}
        <Button asChild className="mt-6">
          <Link href="/dashboard">Open seller dashboard</Link>
        </Button>
      </div>
    );
  }

  if (application?.status === "pending") {
    return (
      <div className="text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-chart-4/20 text-[#a66f0f]">
          <Clock className="size-7" />
        </span>
        <h3 className="mt-4 text-xl font-semibold">Application under review</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          We got your application for <span className="font-medium text-ink">{application.storeName}</span> on{" "}
          {formatDate(application.submittedAt)}. Seller features unlock as soon as an admin approves it.
        </p>
      </div>
    );
  }

  return (
    <>
      {application?.status === "rejected" && (
        <div className="mb-6 flex gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
          <TriangleAlert className="size-5 shrink-0 text-destructive" />
          <div>
            <p className="font-medium">Your last application wasn&apos;t approved</p>
            <p className="mt-1 text-muted-foreground">{application.rejectionReason}</p>
            <p className="mt-1 text-muted-foreground">Update the details below and send it again.</p>
          </div>
        </div>
      )}
      <SellerApplicationForm categories={categories} previous={application} />
    </>
  );
}