import { z } from "zod";

export const sellerApplicationSchema = z.object({
  storeName: z.string().trim().min(3, "Store name needs at least 3 characters").max(50),
  storeDescription: z
    .string()
    .trim()
    .min(30, "Tell buyers a bit more about your store (at least 30 characters)")
    .max(500, "Keep it under 500 characters"),
  portfolioUrl: z.union([z.string().trim().url("Enter a full link, like https://dribbble.com/you"), z.literal("")]),
  specialties: z.array(z.string()).min(1, "Pick at least one category").max(4, "Pick up to 4 categories"),
  agreeToTerms: z.boolean().refine((value) => value, "Please accept the seller terms"),
});

export type SellerApplicationValues = z.infer<typeof sellerApplicationSchema>;