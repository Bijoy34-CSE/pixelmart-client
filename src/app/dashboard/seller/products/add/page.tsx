"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import PageHeader from "@/components/dashboard/PageHeader";
import ProductForm from "@/components/seller/ProductForm";
import { apiFetch, ApiError } from "@/lib/api";
import type { ProductFormValues } from "@/lib/validations/product";

export default function AddProductPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const handleCreate = async ({ updateNote: _note, ...values }: ProductFormValues) => {
    try {
      await apiFetch("/products/seller", { method: "POST", auth: true, body: values });
      toast.success("Submitted! It'll go live once an admin approves it.");
      queryClient.invalidateQueries({ queryKey: ["seller-products"] });
      router.push("/dashboard/seller/products");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "We couldn't save the product");
    }
  };

  return (
    <>
      <PageHeader title="Add a product" description="Fill in the details, upload your files and submit it for review." />
      <ProductForm mode="create" onSubmit={handleCreate} />
    </>
  );
}