"use client";

import { useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Ban, Eye, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import Pagination from "@/components/explore/Pagination";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import UserAvatar from "@/components/admin/UserAvatar";
import UserDetailsDialog from "@/components/admin/UserDetailsDialog";
import { FilterSelect, SearchInput, TableCard, Toolbar, td, th } from "@/components/admin/TableToolbar";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { formatDate } from "@/lib/format";
import type { AdminUser, Role } from "@/types/admin";

const ROLES: Role[] = ["buyer", "seller", "admin"];

type PendingAction =
  | { kind: "role"; user: AdminUser; role: Role }
  | { kind: "status"; user: AdminUser; status: AdminUser["status"] }
  | null;

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const myId = session?.user.id;

  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState<PendingAction>(null);
  const [viewId, setViewId] = useState<string | null>(null);

  const params = new URLSearchParams({ page: String(page), limit: "10" });
  if (search) params.set("search", search);
  if (role) params.set("role", role);
  if (status) params.set("status", status);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["admin-users", search, role, status, page],
    queryFn: () => apiFetch<AdminUser[]>(`/users/admin?${params}`, { auth: true }),
    placeholderData: keepPreviousData,
  });

  const mutation = useMutation({
    mutationFn: (action: NonNullable<PendingAction>) =>
      action.kind === "role"
        ? apiFetch(`/users/admin/${action.user._id}/role`, {
            method: "PATCH",
            auth: true,
            body: { role: action.role },
          })
        : apiFetch(`/users/admin/${action.user._id}/status`, {
            method: "PATCH",
            auth: true,
            body: { status: action.status },
          }),
    onSuccess: (_res, action) => {
      toast.success(
        action.kind === "role"
          ? `${action.user.name} is now ${action.role === "admin" ? "an" : "a"} ${action.role}`
          : action.status === "blocked"
            ? `${action.user.name} has been blocked and signed out`
            : `${action.user.name} can use PixelMart again`
      );
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["admin-user"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      setPending(null);
    },
    onError: (error) => toast.error(error.message),
  });

  // any filter change starts again from page one
  const resetTo = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    setPage(1);
  };

  const users = data?.data ?? [];
  const meta = data?.meta;

  return (
    <>
      <PageHeader
        title="Users"
        description="Search accounts, view details, change roles, and block or unblock access."
      />

      <Toolbar>
        <SearchInput value={search} onChange={resetTo(setSearch)} placeholder="Search by name or email" />
        <FilterSelect
          label="All roles"
          value={role}
          onChange={resetTo(setRole)}
          options={ROLES.map((r) => ({ value: r, label: r[0].toUpperCase() + r.slice(1) }))}
        />
        <FilterSelect
          label="Any status"
          value={status}
          onChange={resetTo(setStatus)}
          options={[
            { value: "active", label: "Active" },
            { value: "blocked", label: "Blocked" },
          ]}
        />
        {meta && (
          <p className="text-sm text-muted-foreground sm:ml-auto">
            {meta.total} {meta.total === 1 ? "user" : "users"}
          </p>
        )}
      </Toolbar>

      {isLoading ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : users.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card px-6 py-16 text-center text-sm text-muted-foreground">
          No users match these filters.
        </div>
      ) : (
        <TableCard className={isFetching ? "opacity-70 transition-opacity" : "transition-opacity"}>
          <thead className="border-b bg-muted/40">
            <tr>
              <th className={th}>User</th>
              <th className={th}>Role</th>
              <th className={th}>Status</th>
              <th className={th}>Joined</th>
              <th className={`${th} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.map((user) => {
              const isMe = user._id === myId;
              return (
                <tr key={user._id} className="hover:bg-muted/30">
                  <td className={td}>
                    <div className="flex items-center gap-3">
                      <UserAvatar user={user} />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-ink">
                          {user.name}
                          {isMe && <span className="ml-2 text-xs font-normal text-muted-foreground">(you)</span>}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className={td}>
                    <select
                      value={user.role}
                      disabled={isMe}
                      onChange={(e) => setPending({ kind: "role", user, role: e.target.value as Role })}
                      aria-label={`Role for ${user.name}`}
                      title={isMe ? "You can't change your own role" : undefined}
                      className="h-8 rounded-md border bg-card px-2 text-sm capitalize disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className={td}>
                    <StatusBadge status={user.status} />
                  </td>
                  <td className={`${td} text-muted-foreground`}>
                    {user.createdAt ? formatDate(user.createdAt) : "—"}
                  </td>
                  <td className={`${td} text-right`}>
                    <div className="flex justify-end gap-1.5">
                      <Button size="sm" variant="ghost" onClick={() => setViewId(user._id)}>
                        <Eye /> View
                      </Button>
                      {/* admins can't block themselves; the server checks this too */}
                      {isMe ? null : user.status === "active" ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setPending({ kind: "status", user, status: "blocked" })}
                        >
                          <Ban /> Block
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setPending({ kind: "status", user, status: "active" })}
                        >
                          <ShieldCheck /> Unblock
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </TableCard>
      )}

      {meta && (
        <div className="mt-6">
          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
        </div>
      )}

      <UserDetailsDialog userId={viewId} onOpenChange={(open) => !open && setViewId(null)} />

      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
        loading={mutation.isPending}
        onConfirm={() => pending && mutation.mutate(pending)}
        destructive={pending?.kind === "status" && pending.status === "blocked"}
        title={
          pending?.kind === "role"
            ? "Change role?"
            : pending?.kind === "status" && pending.status === "blocked"
              ? "Block this user?"
              : "Unblock this user?"
        }
        confirmLabel={
          pending?.kind === "role"
            ? "Change role"
            : pending?.kind === "status" && pending.status === "blocked"
              ? "Block"
              : "Unblock"
        }
        description={
          pending?.kind === "role" ? (
            <>
              <b>{pending.user.name}</b> will go from <b>{pending.user.role}</b> to <b>{pending.role}</b>.
              {pending.role === "admin" && " Admins can manage every user, product and order."}
            </>
          ) : pending?.kind === "status" && pending.status === "blocked" ? (
            <>
              <b>{pending.user.name}</b> will be signed out everywhere and won&apos;t be able to log in until unblocked.
            </>
          ) : (
            <>
              <b>{pending?.user.name}</b> will be able to log in again.
            </>
          )
        }
      />
    </>
  );
}