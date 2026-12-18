"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Archive, Check, Eye, RotateCcw, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import Pagination from "@/components/explore/Pagination";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import ReasonField, { MIN_REASON } from "@/components/admin/ReasonField";
import ProductPreviewDialog from "@/components/admin/ProductPreviewDialog";
import { FilterSelect, SearchInput, TableCard, Toolbar, td, th } from "@/components/admin/TableToolbar";
import { apiFetch } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import type { AdminProductRow, ProductStatus } from "@/types/admin";

const STATUSES: ProductStatus[] = ["pending", "approved", "rejected", "archived"];

type Kind = "approve" | "reject" | "archive" | "delete";
type Action = { product: AdminProductRow; kind: Kind } | null;

const COPY: Record<Kind, { title: string; label: string; text: (name: string, restoring: boolean) => React.ReactNode }> = {
  approve: {
    title: "Approve this product?",
    label: "Approve",
    text: (name, restoring) => (
      <>
        <b>{name}</b> {restoring ? "will be live again" : "goes live"} on the marketplace and shows up in search.
      </>
    ),
  },
  reject: {
    title: "Reject this product?",
    label: "Reject",
    text: (name) => (
      <>
        The seller will see your reason next to <b>{name}</b> and can fix it and resubmit.
      </>
    ),
  },
  archive: {
    title: "Archive this product?",
    label: "Archive",
    text: (name) => (
      <>
        <b>{name}</b> leaves the marketplace. Buyers who already own it can still download it.
      </>
    ),
  },
  delete: {
    title: "Delete this product?",
    label: "Delete",
    text: (name) => (
      <>
        <b>{name}</b> and its file are removed for good. If anyone has bought it, it will be archived instead so they
        keep access.
      </>
    ),
  },
};

function ProductsView() {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(searchParams.get("status") ?? "");
  const [page, setPage] = useState(1);
  const [action, setAction] = useState<Action>(null);
  const [reason, setReason] = useState("");
  const [previewId, setPreviewId] = useState<string | null>(null);

  const params = new URLSearchParams({ page: String(page), limit: "10" });
  if (search) params.set("search", search);
  if (status) params.set("status", status);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["admin-products", search, status, page],
    queryFn: () => apiFetch<AdminProductRow[]>(`/products/admin?${params}`, { auth: true }),
    placeholderData: keepPreviousData,
  });

  const close = () => {
    setAction(null);
    setReason("");
  };

  const mutation = useMutation({
    mutationFn: ({ product, kind }: NonNullable<Action>) =>
      kind === "delete"
        ? apiFetch<{ archived?: boolean }>(`/products/admin/${product._id}`, { method: "DELETE", auth: true })
        : apiFetch<{ archived?: boolean }>(`/products/admin/${product._id}/moderate`, {
            method: "PATCH",
            auth: true,
            body: kind === "reject" ? { action: "reject", reason: reason.trim() } : { action: kind },
          }),
    onSuccess: (res, { product, kind }) => {
      const messages: Record<Kind, string> = {
        approve: `${product.name} is live`,
        reject: "Product rejected. The seller can see why.",
        archive: `${product.name} was archived`,
        delete: res.data?.archived
          ? "It has sales, so it was archived instead. Buyers keep their downloads."
          : `${product.name} was deleted`,
      };
      toast.success(messages[kind]);
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      queryClient.invalidateQueries({ queryKey: ["admin-product"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      close();
    },
    onError: (error) => toast.error(error.message),
  });

  const resetTo = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    setPage(1);
  };

  const products = data?.data ?? [];
  const meta = data?.meta;
  const copy = action ? COPY[action.kind] : null;

  return (
    <>
      <PageHeader title="Products" description="Review new listings, and archive or remove products." />

      <Toolbar>
        <SearchInput value={search} onChange={resetTo(setSearch)} placeholder="Search product or seller" />
        <FilterSelect
          label="Any status"
          value={status}
          onChange={resetTo(setStatus)}
          options={STATUSES.map((s) => ({ value: s, label: s[0].toUpperCase() + s.slice(1) }))}
        />
        {meta && (
          <p className="text-sm text-muted-foreground sm:ml-auto">
            {meta.total} {meta.total === 1 ? "product" : "products"}
          </p>
        )}
      </Toolbar>

      {isLoading ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card px-6 py-16 text-center text-sm text-muted-foreground">
          {status === "pending" ? "Nothing waiting for review." : "No products match these filters."}
        </div>
      ) : (
        <TableCard className={isFetching ? "opacity-70 transition-opacity" : "transition-opacity"}>
          <thead className="border-b bg-muted/40">
            <tr>
              <th className={th}>Product</th>
              <th className={th}>Seller</th>
              <th className={th}>Price</th>
              <th className={th}>Status</th>
              <th className={th}>Sales</th>
              <th className={th}>Added</th>
              <th className={`${th} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {products.map((product) => (
              <tr key={product._id} className="hover:bg-muted/30">
                <td className={td}>
                  <button onClick={() => setPreviewId(product._id)} className="flex items-center gap-3 text-left">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={product.thumbnail} alt="" className="aspect-[4/3] w-14 shrink-0 rounded-lg bg-muted object-cover" />
                    <span className="min-w-0">
                      <span className="line-clamp-1 font-medium text-ink hover:underline">{product.name}</span>
                      <span className="block text-xs text-muted-foreground">{product.category?.name ?? "—"}</span>
                    </span>
                  </button>
                </td>
                <td className={td}>
                  <p className="text-ink">{product.seller?.name ?? "—"}</p>
                  <p className="text-xs text-muted-foreground">{product.seller?.email}</p>
                </td>
                <td className={`${td} font-medium`}>{formatPrice(product.finalPrice)}</td>
                <td className={td}>
                  <StatusBadge status={product.status} />
                  {product.status === "rejected" && product.rejectionReason && (
                    <p className="mt-1 line-clamp-1 max-w-40 text-xs text-muted-foreground" title={product.rejectionReason}>
                      {product.rejectionReason}
                    </p>
                  )}
                </td>
                <td className={td}>{product.totalSales}</td>
                <td className={`${td} text-muted-foreground`}>{formatDate(product.createdAt)}</td>
                <td className={td}>
                  <div className="flex justify-end gap-1.5">
                    <Button size="icon-sm" variant="ghost" aria-label="View details" onClick={() => setPreviewId(product._id)}>
                      <Eye />
                    </Button>
                    {product.status === "pending" && (
                      <>
                        <Button size="sm" variant="outline" onClick={() => setAction({ product, kind: "reject" })}>
                          <X /> Reject
                        </Button>
                        <Button size="sm" onClick={() => setAction({ product, kind: "approve" })}>
                          <Check /> Approve
                        </Button>
                      </>
                    )}
                    {product.status === "approved" && (
                      <Button size="sm" variant="outline" onClick={() => setAction({ product, kind: "archive" })}>
                        <Archive /> Archive
                      </Button>
                    )}
                    {(product.status === "rejected" || product.status === "archived") && (
                      <Button size="sm" variant="outline" onClick={() => setAction({ product, kind: "approve" })}>
                        {product.status === "archived" ? <RotateCcw /> : <Check />}
                        {product.status === "archived" ? "Restore" : "Approve"}
                      </Button>
                    )}
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      aria-label="Delete product"
                      onClick={() => setAction({ product, kind: "delete" })}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      )}

      {meta && (
        <div className="mt-6">
          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
        </div>
      )}

      <ProductPreviewDialog productId={previewId} onOpenChange={(open) => !open && setPreviewId(null)} />

      <ConfirmDialog
        open={action !== null}
        onOpenChange={(open) => !open && close()}
        loading={mutation.isPending}
        onConfirm={() => action && mutation.mutate(action)}
        confirmDisabled={action?.kind === "reject" && reason.trim().length < MIN_REASON}
        destructive={action?.kind === "reject" || action?.kind === "delete"}
        title={copy?.title ?? ""}
        confirmLabel={copy?.label ?? ""}
        description={action && copy ? copy.text(action.product.name, action.product.status === "archived") : null}
      >
        {action?.kind === "reject" && (
          <ReasonField
            value={reason}
            onChange={setReason}
            placeholder="e.g. Preview images are blurry. Please upload clear screenshots of the actual files."
          />
        )}
      </ConfirmDialog>
    </>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 rounded-2xl" />}>
      <ProductsView />
    </Suspense>
  );
}