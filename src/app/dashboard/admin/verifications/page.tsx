"use client";

import { useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BadgeCheck, Check, ExternalLink, ShieldOff, X } from "lucide-react";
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

type VerificationRow = {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  sellerApplication?: { storeName?: string };
  sellerVerification: {
    status: "pending" | "verified" | "rejected";
    portfolioUrl?: string;
    note?: string;
    rejectionReason?: string;
    submittedAt?: string;
    reviewedAt?: string;
  };
  approvedProducts: number;
  totalSales: number;
  reviews: number;
};

type Action = "approve" | "reject" | "revoke";
type Decision = { row: VerificationRow; action: Action } | null;

const TABS = [
  { value: "pending", label: "Pending" },
  { value: "verified", label: "Verified" },
  { value: "rejected", label: "Rejected" },
  { value: "", label: "All" },
];

const COPY: Record<Action, { title: string; label: string; text: string }> = {
  approve: {
    title: "Verify this seller?",
    label: "Verify",
    text: "A verified badge appears next to their name on every product right away.",
  },
  reject: {
    title: "Reject this request?",
    label: "Reject",
    text: "The seller sees your reason on their profile page and can apply again.",
  },
  revoke: {
    title: "Remove the verified badge?",
    label: "Remove badge",
    text: "The badge disappears from all their products. They'll see your reason and can apply again later.",
  },
};

export default function AdminVerificationsPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const [decision, setDecision] = useState<Decision>(null);
  const [reason, setReason] = useState("");

  const params = new URLSearchParams({ page: String(page), limit: "8" });
  if (status) params.set("status", status);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["admin-verifications", status, page],
    queryFn: () => apiFetch<VerificationRow[]>(`/verification/admin?${params}`, { auth: true }),
    placeholderData: keepPreviousData,
  });

  const close = () => {
    setDecision(null);
    setReason("");
  };

  const mutation = useMutation({
    mutationFn: ({ row, action }: NonNullable<Decision>) =>
      apiFetch(`/verification/admin/${row._id}`, {
        method: "PATCH",
        auth: true,
        body: action === "approve" ? { action } : { action, reason: reason.trim() },
      }),
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ["admin-verifications"] });
      close();
    },
    onError: (error) => toast.error(error.message),
  });

  const rows = data?.data ?? [];
  const meta = data?.meta;
  const needsReason = decision?.action === "reject" || decision?.action === "revoke";
  const copy = decision ? COPY[decision.action] : null;

  return (
    <>
      <PageHeader title="Seller verification" description="Review sellers who asked for the verified badge." />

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
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-2xl" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card px-6 py-16 text-center text-sm text-muted-foreground">
          {status === "pending" ? "No requests waiting." : "Nothing here yet."}
        </div>
      ) : (
        <div className={cn("grid gap-4 transition-opacity lg:grid-cols-2", isFetching && "opacity-70")}>
          {rows.map((row) => {
            const v = row.sellerVerification;
            return (
              <article key={row._id} className="flex flex-col rounded-2xl border bg-card p-5">
                <div className="flex items-start gap-3">
                  <UserAvatar user={row} size="size-10" />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 font-heading font-semibold text-ink">
                      <span className="truncate">{row.sellerApplication?.storeName || row.name}</span>
                      {v.status === "verified" && <BadgeCheck className="size-4 shrink-0 text-teal" />}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {row.name} · {row.email}
                    </p>
                  </div>
                  <StatusBadge status={v.status === "verified" ? "approved" : v.status} />
                </div>

                <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                  {[
                    { label: "Live products", value: row.approvedProducts },
                    { label: "Sales", value: row.totalSales },
                    { label: "Reviews", value: row.reviews },
                  ].map((s) => (
                    <div key={s.label} className="rounded-xl bg-muted/50 px-2 py-2.5">
                      <dt className="text-xs text-muted-foreground">{s.label}</dt>
                      <dd className="font-heading text-lg font-semibold text-ink">{s.value}</dd>
                    </div>
                  ))}
                </dl>

                {v.note && <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{v.note}</p>}

                <div className="mt-3 flex flex-wrap gap-4 text-sm">
                  {v.portfolioUrl && (
                    <a
                      href={v.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                    >
                      Portfolio <ExternalLink className="size-3.5" />
                    </a>
                  )}
                  <a
                    href={`/sellers/${row._id}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                  >
                    Store page <ExternalLink className="size-3.5" />
                  </a>
                </div>

                {v.status === "rejected" && v.rejectionReason && (
                  <p className="mt-4 rounded-lg bg-destructive/5 px-3 py-2 text-xs text-destructive">
                    <span className="font-medium">Reason given:</span> {v.rejectionReason}
                  </p>
                )}

                <div className="flex-1" />

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                  <p className="text-xs text-muted-foreground">
                    {v.submittedAt && `Asked ${formatDate(v.submittedAt)}`}
                    {v.reviewedAt && ` · decided ${formatDate(v.reviewedAt)}`}
                  </p>
                  {v.status === "pending" && (
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => setDecision({ row, action: "reject" })}>
                        <X /> Reject
                      </Button>
                      <Button size="sm" onClick={() => setDecision({ row, action: "approve" })}>
                        <Check /> Verify
                      </Button>
                    </div>
                  )}
                  {v.status === "verified" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-destructive hover:text-destructive"
                      onClick={() => setDecision({ row, action: "revoke" })}
                    >
                      <ShieldOff /> Remove badge
                    </Button>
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
        confirmDisabled={needsReason && reason.trim().length < MIN_REASON}
        destructive={needsReason}
        title={copy?.title ?? ""}
        confirmLabel={copy?.label ?? ""}
        description={
          <>
            <b>{decision?.row.sellerApplication?.storeName || decision?.row.name}</b>. {copy?.text}
          </>
        }
      >
        {needsReason && (
          <ReasonField
            value={reason}
            onChange={setReason}
            placeholder="e.g. Your portfolio link doesn't work. Please add a live link to your past work."
          />
        )}
      </ConfirmDialog>
    </>
  );
}