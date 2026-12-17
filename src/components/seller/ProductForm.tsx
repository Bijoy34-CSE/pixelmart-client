"use client";

import { useForm, type Path, type PathValue } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ImageUploader from "./ImageUploader";
import FileUploadField from "./FileUploadField";
import TagInput from "./TagInput";
import { apiFetch } from "@/lib/api";
import { FILE_TYPES } from "@/lib/constants";
import { guessFileType } from "@/lib/upload";
import { productFormSchema, type ProductFormValues } from "@/lib/validations/product";
import type { Category } from "@/types/product";

type ProductFormProps = {
  mode: "create" | "edit";
  initialValues?: Partial<ProductFormValues>;
  onSubmit: (values: ProductFormValues) => Promise<void>;
};

const emptyValues: ProductFormValues = {
  name: "",
  category: "",
  shortDescription: "",
  description: "",
  thumbnail: "",
  previewImages: [],
  file: null,
  fileType: "",
  fileSize: 0,
  price: undefined as unknown as number,
  discountPrice: undefined,
  tags: [],
  updateNote: "",
};

const numberOrUndefined = (value: string) => (value === "" ? undefined : Number(value));

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-6 rounded-2xl border bg-card p-6 lg:grid-cols-[260px_1fr]">
      <div>
        <h2 className="font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-xs text-destructive">{message}</p> : null;
}

export default function ProductForm({ mode, initialValues, onSubmit }: ProductFormProps) {
  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: () => apiFetch<Category[]>("/categories").then((res) => res.data),
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: { ...emptyValues, ...initialValues },
  });

  const values = watch();
    const set = <K extends Path<ProductFormValues>>(key: K, value: PathValue<ProductFormValues, K>) =>
    setValue(key, value, { shouldValidate: true, shouldDirty: true });

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit, () => toast.error("Some fields need attention"))}
      className="space-y-6"
    >
      <Section title="Basics" description="How the product shows up in search and on its page.">
        <div className="space-y-1.5">
          <Label htmlFor="name">Product name</Label>
          <Input id="name" placeholder="Orbit Dashboard UI Kit" {...register("name")} aria-invalid={!!errors.name} />
          <FieldError message={errors.name?.message} />
        </div>

        <div className="space-y-1.5">
          <Label>Category</Label>
          <Select value={values.category} onValueChange={(value) => set("category", value)}>
            <SelectTrigger className="w-full" aria-invalid={!!errors.category}>
              <SelectValue placeholder="Choose a category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category._id} value={category._id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError message={errors.category?.message} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="shortDescription">Short description</Label>
          <Input
            id="shortDescription"
            placeholder="One line that sums it up. Shown on cards and at the top of the page."
            {...register("shortDescription")}
            aria-invalid={!!errors.shortDescription}
          />
          <FieldError message={errors.shortDescription?.message} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="description">Full description</Label>
          <Textarea
            id="description"
            rows={8}
            placeholder={"What's inside, who it's for, and what they get.\nStart a line with \"- \" to make a bullet list."}
            {...register("description")}
            aria-invalid={!!errors.description}
          />
          <FieldError message={errors.description?.message} />
        </div>

        <div className="space-y-1.5">
          <Label>Tags</Label>
          <TagInput value={values.tags} onChange={(tags) => set("tags", tags)} />
          <FieldError message={errors.tags?.message} />
        </div>
      </Section>

      <Section title="Images" description="A thumbnail for cards and up to 6 previews for the gallery.">
        <div className="space-y-1.5">
          <Label>Thumbnail</Label>
          <ImageUploader
            max={1}
            value={values.thumbnail ? [values.thumbnail] : []}
            onChange={(urls) => set("thumbnail", urls[0] ?? "")}
            error={errors.thumbnail?.message}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Preview images</Label>
          <ImageUploader
            max={6}
            value={values.previewImages}
            onChange={(urls) => set("previewImages", urls)}
            error={errors.previewImages?.message}
          />
        </div>
      </Section>

      <Section title="Product file" description="What buyers download after paying. Stored in private storage.">
        <FileUploadField
          value={values.file}
          size={values.fileSize}
          error={errors.file?.message}
          onUploaded={(file, size) => {
            set("file", file);
            set("fileSize", size);
            const guessed = guessFileType(file.originalName);
            if (guessed) set("fileType", guessed);
          }}
        />
        <div className="space-y-1.5">
          <Label>File type</Label>
          <Select value={values.fileType} onValueChange={(value) => set("fileType", value)}>
            <SelectTrigger className="w-full sm:w-60" aria-invalid={!!errors.fileType}>
              <SelectValue placeholder="Choose a file type" />
            </SelectTrigger>
            <SelectContent>
              {FILE_TYPES.map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError message={errors.fileType?.message} />
        </div>
      </Section>

      <Section title="Pricing" description="Prices are in USD. You keep 90% of each sale.">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="price">Regular price</Label>
            <Input
              id="price"
              type="number"
              step="0.01"
              min={1}
              placeholder="29"
              {...register("price", { setValueAs: numberOrUndefined })}
              aria-invalid={!!errors.price}
            />
            <FieldError message={errors.price?.message} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="discountPrice">
              Discount price <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="discountPrice"
              type="number"
              step="0.01"
              min={0}
              placeholder="19"
              {...register("discountPrice", { setValueAs: numberOrUndefined })}
              aria-invalid={!!errors.discountPrice}
            />
            <FieldError message={errors.discountPrice?.message} />
          </div>
        </div>
        {values.price > 0 && (
          <p className="rounded-lg bg-teal/10 px-3 py-2 text-sm text-teal">
            You&apos;ll earn about ${(((values.discountPrice ?? values.price) || 0) * 0.9).toFixed(2)} per sale.
          </p>
        )}
      </Section>

      {mode === "edit" && (
        <Section
          title="Update note"
          description="Optional. Buyers who already own this product see this in their library."
        >
          <Input placeholder="Added 12 new dashboard screens" {...register("updateNote")} />
        </Section>
      )}

      <div className="flex justify-end gap-3">
        <p className="mr-auto self-center text-sm text-muted-foreground">
          {mode === "create"
            ? "New products are reviewed by an admin before they go live."
            : "Changing the name, description, images or file sends the product back for review."}
        </p>
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />}
          {mode === "create" ? "Submit for review" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}