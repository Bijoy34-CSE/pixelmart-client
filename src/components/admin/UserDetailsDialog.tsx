"use client";

import { useQuery } from "@tanstack/react-query";
import { BadgeCheck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import StatusBadge from "@/components/dashboard/StatusBadge";
import UserAvatar from "@/components/admin/UserAvatar";
import { apiFetch } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";

type DetailUser = {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  role: string;
  status: string;
  phone?: string;
  bio?: string;
  createdAt?: string;
  sellerApplication?: { storeName?: string; status?: string };
  sellerVerification?: { status?: string };
};

type DetailResponse = (DetailUser & { stats?: Record<string, unknown> }) | { user: DetailUser; stats?: Record<string, unknown> };

// "totalSpent" -> "Total spent"
const humanize = (key: string) =>
  key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()).trim();

const isMoney = (key: string) => /spent|revenue|earning|gross|amount|sales\b/i.test(key) && !/count|units/i.test(key);

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-2 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-right font-medium text-ink">{children}</dd>
    </div>
  );
}

export default function UserDetailsDialog({
  userId,
  onOpenChange,
}: {
  userId: string | null;
  onOpenChange: (open: boolean) => void;
}) {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-user", userId],
    queryFn: () => apiFetch<DetailResponse>(`/users/admin/${userId}`, { auth: true }).then((r) => r.data),
    enabled: Boolean(userId),
  });

  const user: DetailUser | undefined = data ? ("user" in data ? data.user : data) : undefined;
  const stats = Object.entries((data?.stats ?? {}) as Record<string, unknown>).filter(
    ([, value]) => typeof value === "number"
  ) as [string, number][];

  return (
    <Dialog open={Boolean(userId)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        {isLoading || !user ? (
          <div className="space-y-3">
            <DialogTitle className="sr-only">Loading user</DialogTitle>
            <Skeleton className="h-16" />
            <Skeleton className="h-40" />
          </div>
        ) : (
          <>
            <DialogHeader>
              <div className="flex items-center gap-3">
                <UserAvatar user={user} size="size-12" />
                <div className="min-w-0 text-left">
                  <DialogTitle className="flex items-center gap-1.5">
                    <span className="truncate">{user.name}</span>
                    {user.sellerVerification?.status === "verified" && <BadgeCheck className="size-4 shrink-0 text-teal" />}
                  </DialogTitle>
                  <DialogDescription className="truncate">{user.email}</DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <dl className="divide-y rounded-xl border px-4">
              <Row label="Role">
                <span className="capitalize">{user.role}</span>
              </Row>
              <Row label="Status">
                <StatusBadge status={user.status} />
              </Row>
              <Row label="Joined">{user.createdAt ? formatDate(user.createdAt) : "—"}</Row>
              <Row label="Phone">{user.phone || "—"}</Row>
              {user.sellerApplication?.storeName && <Row label="Store">{user.sellerApplication.storeName}</Row>}
              {user.sellerApplication?.status && (
                <Row label="Seller application">
                  <StatusBadge status={user.sellerApplication.status} />
                </Row>
              )}
            </dl>

            {user.bio && <p className="text-sm leading-relaxed text-muted-foreground">{user.bio}</p>}

            {stats.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {stats.map(([key, value]) => (
                  <div key={key} className="rounded-xl bg-muted/50 px-3 py-2.5">
                    <p className="text-xs text-muted-foreground">{humanize(key)}</p>
                    <p className="font-heading text-lg font-semibold text-ink">
                      {isMoney(key) ? formatPrice(value) : value}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}