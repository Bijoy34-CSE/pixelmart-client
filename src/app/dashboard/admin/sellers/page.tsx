"use client";

import { useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ExternalLink, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import Pagination from "@/components/explore/Pagination";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import ReasonField, { MIN_REASON } from "@/components/admin/ReasonField";
import UserAvatar from "@/components/admin/UserAvatar";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { SellerApplicationRow } from "@/types/admin";

const TABS = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "", label: "All" },
];

type Decision = { row: SellerApplicationRow; action: "approve" | "reject" } | null;

// seeded demo sellers only have a status and store name, so every other field is optional here
const storeNameOf = (row: SellerApplicationRow) => row.sellerApplication.storeName || row.name;

export default function SellerApplicationsPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const [decision, setDecision] = useState<Decision>(null);
  const [reason, setReason] = useState("");

  const params = new URLSearchParams({ page: String(page), limit: "8" });
  if (status) params.set("status", status);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["admin-applications", status, page],
    queryFn: () => apiFetch<SellerApplicationRow[]>(`/sellers/applications?${params}`, { auth: true }),
    placeholderData: keepPreviousData,
  });

  const close = () => {
    setDecision(null);
    setReason("");
  };

  const mutation = useMutation({
    mutationFn: (d: NonNullable<Decision>) =>
      apiFetch(`/sellers/applications/${d.row._id}`, {
        method: "PATCH",
        auth: true,
        body: d.action === "approve" ? { action: "approve" } : { action: "reject", reason: reason.trim() },
      }),
    onSuccess: (_res, d) => {
      toast.success(
        d.action === "approve"
          ? `${storeNameOf(d.row)} can now sell on PixelMart`
          : "Application rejected. The applicant will see your reason."
      );
      queryClient.invalidateQueries({ queryKey: ["admin-applications"] });
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      close();
    },
    onError: (error) => toast.error(error.message),
  });

  const rows = data?.data ?? [];
  const meta = data?.meta;
  const rejecting = decision?.action === "reject";

  return (
    <>
      <PageHeader title="Seller applications" description="Review buyers who want to open a store on PixelMart." />

      <div className="mb-6 flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter by status">
        {TABS.map((tab) => (
          <button
            key={tab.label}
            role="tab"
            aria-selected={status === tab.value}
            onClick={() => {
              setStatus(tab.value);
              setPage(1);
            }}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              status === tab.value ? "border-ink bg-ink text-white" : "bg-card text-muted-foreground hover:text-ink"
            )}
          >
            {tab.label}
          </button>
        ))}
        {meta && <p className="ml-auto text-sm text-muted-foreground">{meta.total} total</p>}
      </div>

      {isLoading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-2xl" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card px-6 py-16 text-center text-sm text-muted-foreground">
          {status === "pending" ? "No applications waiting. You're all caught up." : "Nothing here yet."}
        </div>
      ) : (
        <div className={cn("grid gap-4 transition-opacity lg:grid-cols-2", isFetching && "opacity-70")}>
          {rows.map((row) => {
            const app = row.sellerApplication;
            const specialties = app.specialties ?? [];
            const canDecide = app.status === "pending" && row.role === "buyer";

            return (
              <article key={row._id} className="flex flex-col rounded-2xl border bg-card p-5">
                <div className="flex items-start gap-3">
                  <UserAvatar user={row} size="size-10" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-heading font-semibold text-ink">{storeNameOf(row)}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {row.name} · {row.email}
                    </p>
                  </div>
                  <StatusBadge status={app.status} />
                </div>

                {app.storeDescription && (
                  <p className="mt-4 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                    {app.storeDescription}
                  </p>
                )}

                {(specialties.length > 0 || app.portfolioUrl) && (
                  <div className="mt-4 flex flex-wrap items-center gap-1.5">
                    {specialties.map((item) => (
                      <span key={item} className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-ink">
                        {item}
                      </span>
                    ))}
                    {app.portfolioUrl && (
                      <a
                        href={app.portfolioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-1 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                      >
                        Portfolio <ExternalLink className="size-3" />
                      </a>
                    )}
                  </div>
                )}

                {app.status === "rejected" && app.rejectionReason && (
                  <p className="mt-4 rounded-lg bg-destructive/5 px-3 py-2 text-xs text-destructive">
                    <span className="font-medium">Reason given:</span> {app.rejectionReason}
                  </p>
                )}

                <div className="flex-1" />

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                  <p className="text-xs text-muted-foreground">
                    {app.submittedAt ? `Applied ${formatDate(app.submittedAt)}` : "Added by PixelMart"}
                    {app.reviewedAt && ` · decided ${formatDate(app.reviewedAt)}`}
                  </p>
                  {canDecide && (
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => setDecision({ row, action: "reject" })}>
                        <X /> Reject
                      </Button>
                      <Button size="sm" onClick={() => setDecision({ row, action: "approve" })}>
                        <Check /> Approve
                      </Button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {meta && (
        <div className="mt-6">
          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
        </div>
      )}

      <ConfirmDialog
        open={decision !== null}
        onOpenChange={(open) => !open && close()}
        loading={mutation.isPending}
        onConfirm={() => decision && mutation.mutate(decision)}
        confirmDisabled={rejecting && reason.trim().length < MIN_REASON}
        destructive={rejecting}
        title={rejecting ? "Reject this application?" : "Approve this seller?"}
        confirmLabel={rejecting ? "Reject" : "Approve"}
        description={
          rejecting ? (
            <>
              <b>{decision?.row.name}</b> will see this reason on their Become a Seller page and can apply again.
            </>
          ) : (
            <>
              <b>{decision?.row.name}</b> becomes a seller right away and can start listing products as{" "}
              <b>{decision ? storeNameOf(decision.row) : ""}</b>.
            </>
          )
        }
      >
        {rejecting && (
          <ReasonField
            value={reason}
            onChange={setReason}
            placeholder="e.g. Please add a portfolio link so we can see examples of your work."
          />
        )}
      </ConfirmDialog>
    </>
  );
}