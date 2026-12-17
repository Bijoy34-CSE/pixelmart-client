"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Archive, ArchiveRestore, ExternalLink, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import Pagination from "@/components/explore/Pagination";
import { apiFetch, ApiError } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { SellerProductRow } from "@/types/seller-product";

const tabs = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "archived", label: "Archived" },
];

export default function MyProductsPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<SellerProductRow | null>(null);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["seller-products", status, page],
    queryFn: () =>
      apiFetch<SellerProductRow[]>(`/products/seller/mine?page=${page}&limit=8${status ? `&status=${status}` : ""}`, {
        auth: true,
      }),
    placeholderData: keepPreviousData,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["seller-products"] });

  const archiveMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`/products/seller/${id}/archive`, { method: "PATCH", auth: true }),
    onSuccess: (res) => {
      toast.success(res.message);
      refresh();
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Something went wrong"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`/products/seller/${id}`, { method: "DELETE", auth: true }),
    onSuccess: (res) => {
      toast.success(res.message);
      setToDelete(null);
      refresh();
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Couldn't delete the product"),
  });

  const products = data?.data ?? [];

  return (
    <>
      <PageHeader
        title="My Products"
        description="Everything you've submitted, with its review status."
        actions={
          <Button asChild>
            <Link href="/dashboard/seller/products/add">
              <Plus /> Add product
            </Link>
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => {
              setStatus(tab.value);
              setPage(1);
            }}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              status === tab.value ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border bg-card">
        {isLoading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-muted-foreground">No products here yet.</p>
            <Button asChild className="mt-4">
              <Link href="/dashboard/seller/products/add">Add your first product</Link>
            </Button>
          </div>
        ) : (
          <Table className={isFetching ? "opacity-60 transition-opacity" : undefined}>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Sales</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product._id}>
                  <TableCell className="min-w-[260px]">
                    <div className="flex items-center gap-3">
                      <span className="relative aspect-[4/3] w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                        <Image src={product.thumbnail} alt="" fill sizes="64px" className="object-cover" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{product.name}</p>
                        {product.status === "rejected" && product.rejectionReason && (
                          <p className="mt-0.5 max-w-xs whitespace-normal text-xs text-destructive">
                            Rejected: {product.rejectionReason}
                          </p>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{product.category?.name}</TableCell>
                  <TableCell>
                    <span className="font-medium">{formatPrice(product.finalPrice)}</span>
                    {product.discountPrice != null && (
                      <span className="ml-1 text-xs text-muted-foreground line-through">{formatPrice(product.price)}</span>
                    )}
                  </TableCell>
                  <TableCell>{product.totalSales}</TableCell>
                  <TableCell>{product.reviewCount ? `${product.averageRating.toFixed(1)} ★` : "—"}</TableCell>
                  <TableCell>
                    <StatusBadge status={product.status} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{formatDate(product.createdAt)}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label={`Actions for ${product.name}`}>
                          <MoreHorizontal />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {product.status === "approved" && (
                          <DropdownMenuItem asChild>
                            <Link href={`/products/${product.slug}`} target="_blank">
                              <ExternalLink /> View live page
                            </Link>
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem asChild>
                          <Link href={`/dashboard/seller/products/${product._id}/edit`}>
                            <Pencil /> Edit
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => archiveMutation.mutate(product._id)}>
                          {product.status === "archived" ? <ArchiveRestore /> : <Archive />}
                          {product.status === "archived" ? "Restore" : "Archive"}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive" onClick={() => setToDelete(product)}>
                          <Trash2 /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {data?.meta && (
        <div className="mt-6">
          <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onPageChange={setPage} />
        </div>
      )}

      <AlertDialog open={!!toDelete} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &quot;{toDelete?.name}&quot;?</AlertDialogTitle>
            <AlertDialogDescription>
              {toDelete && toDelete.totalSales > 0
                ? "This product has sales, so it'll be archived instead. Buyers keep their downloads."
                : "The product and its file will be removed for good. This can't be undone."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault(); // keep the dialog open until the request finishes
                if (toDelete) deleteMutation.mutate(toDelete._id);
              }}
              disabled={deleteMutation.isPending}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {toDelete && toDelete.totalSales > 0 ? "Archive" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}