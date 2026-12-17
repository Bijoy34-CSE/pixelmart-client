"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/dashboard/PageHeader";
import ProductForm from "@/components/seller/ProductForm";
import { apiFetch, ApiError } from "@/lib/api";
import type { ProductFormValues } from "@/lib/validations/product";
import type { SellerProductDetail } from "@/types/seller-product";

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: product, isLoading, error } = useQuery({
    queryKey: ["seller-product", id],
    queryFn: () => apiFetch<SellerProductDetail>(`/products/seller/mine/${id}`, { auth: true }).then((res) => res.data),
  });

  const handleUpdate = async (values: ProductFormValues) => {
    try {
      const res = await apiFetch<{ sentForReview: boolean }>(`/products/seller/${id}`, {
        method: "PATCH",
        auth: true,
        body: { ...values, discountPrice: values.discountPrice ?? null, updateNote: values.updateNote || undefined },
      });
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ["seller-products"] });
      queryClient.invalidateQueries({ queryKey: ["seller-product", id] });
      router.push("/dashboard/seller/products");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "We couldn't save your changes");
    }
  };

  if (error) {
    return <p className="text-muted-foreground">This product doesn&apos;t exist or isn&apos;t yours.</p>;
  }

  if (isLoading || !product) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }

  return (
    <>
      <PageHeader title="Edit product" description={product.name} />
      <ProductForm
        mode="edit"
        initialValues={{
          name: product.name,
          category: product.category._id,
          shortDescription: product.shortDescription,
          description: product.description,
          thumbnail: product.thumbnail,
          previewImages: product.previewImages,
          file: product.file,
          fileType: product.fileType,
          fileSize: product.fileSize,
          price: product.price,
          discountPrice: product.discountPrice,
          tags: product.tags,
          updateNote: "",
        }}
        onSubmit={handleUpdate}
      />
    </>
  );
}