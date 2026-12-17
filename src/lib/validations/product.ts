import { z } from "zod";

export const productFormSchema = z
  .object({
    name: z.string().trim().min(3, "Product name is too short").max(100),
    category: z.string().min(1, "Choose a category"),
    shortDescription: z.string().trim().min(20, "Write at least 20 characters").max(200),
    description: z.string().trim().min(80, "Write at least 80 characters").max(5000),
    thumbnail: z.string().url("Upload a thumbnail"),
    previewImages: z.array(z.string().url()).min(1, "Add at least one preview image").max(6),
    file: z.object({ key: z.string(), originalName: z.string(), mimeType: z.string().optional() }).nullable(),
    fileType: z.string().min(1, "Choose a file type"),
    fileSize: z.number(),
    price: z.number({ message: "Enter a price" }).min(1, "Minimum price is $1").max(999, "Maximum price is $999"),
    discountPrice: z.number().min(0, "Discount can't be negative").optional(),
    tags: z.array(z.string()).max(10, "Up to 10 tags"),
    updateNote: z.string().trim().max(200).optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.file) {
      ctx.addIssue({ code: "custom", path: ["file"], message: "Upload the product file" });
    }
    if (data.discountPrice !== undefined && data.discountPrice >= data.price) {
      ctx.addIssue({ code: "custom", path: ["discountPrice"], message: "Discount must be lower than the price" });
    }
  });

export type ProductFormValues = z.infer<typeof productFormSchema>;