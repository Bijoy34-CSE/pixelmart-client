"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, ApiError } from "@/lib/api";
import { sellerApplicationSchema, type SellerApplicationValues } from "@/lib/validations/seller";
import type { SellerApplication } from "@/types/seller";

type SellerApplicationFormProps = {
  categories: string[];
  previous?: SellerApplication | null;
};

export default function SellerApplicationForm({ categories, previous }: SellerApplicationFormProps) {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SellerApplicationValues>({
    resolver: zodResolver(sellerApplicationSchema),
    // a rejected applicant gets their last answers back instead of an empty form
    defaultValues: {
      storeName: previous?.storeName ?? "",
      storeDescription: previous?.storeDescription ?? "",
      portfolioUrl: previous?.portfolioUrl ?? "",
      specialties: previous?.specialties ?? [],
      agreeToTerms: false,
    },
  });

  const specialties = watch("specialties");
  const description = watch("storeDescription");
  const agreed = watch("agreeToTerms");

  const toggleSpecialty = (name: string) => {
    const next = specialties.includes(name)
      ? specialties.filter((item) => item !== name)
      : [...specialties, name];
    setValue("specialties", next, { shouldValidate: true });
  };

  const onSubmit = async (values: SellerApplicationValues) => {
    try {
      await apiFetch("/sellers/apply", { method: "POST", auth: true, body: values });
      toast.success("Application sent! We'll review it shortly.");
      queryClient.invalidateQueries({ queryKey: ["my-application"] });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "We couldn't send your application");
    }
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit, () => toast.error("Please fix the highlighted fields"))}
      className="space-y-5"
    >
      <div className="space-y-1.5">
        <Label htmlFor="storeName">Store name</Label>
        <Input id="storeName" placeholder="Pixel Forge" aria-invalid={!!errors.storeName} {...register("storeName")} />
        {errors.storeName && <p className="text-xs text-destructive">{errors.storeName.message}</p>}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="storeDescription">What will you sell?</Label>
          <span className="text-xs text-muted-foreground">{description.length}/500</span>
        </div>
        <Textarea
          id="storeDescription"
          rows={4}
          placeholder="A short pitch for buyers: what you make, who it's for, and what makes it good."
          aria-invalid={!!errors.storeDescription}
          {...register("storeDescription")}
        />
        {errors.storeDescription && <p className="text-xs text-destructive">{errors.storeDescription.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="portfolioUrl">
          Portfolio link <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Input
          id="portfolioUrl"
          placeholder="https://dribbble.com/you"
          aria-invalid={!!errors.portfolioUrl}
          {...register("portfolioUrl")}
        />
        {errors.portfolioUrl && <p className="text-xs text-destructive">{errors.portfolioUrl.message}</p>}
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Categories you&apos;ll publish in</legend>
        <div className="grid grid-cols-2 gap-2">
          {categories.map((name) => (
            <label
              key={name}
              className="flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5"
            >
              <Checkbox checked={specialties.includes(name)} onCheckedChange={() => toggleSpecialty(name)} />
              {name}
            </label>
          ))}
        </div>
        {errors.specialties && <p className="text-xs text-destructive">{errors.specialties.message}</p>}
      </fieldset>

      <label className="flex cursor-pointer items-start gap-2.5 text-sm">
        <Checkbox
          checked={agreed}
          onCheckedChange={(checked) => setValue("agreeToTerms", checked === true, { shouldValidate: true })}
          className="mt-0.5"
        />
        <span className="text-muted-foreground">
          I&apos;ll only upload work I own, and I agree that PixelMart keeps a 10% commission on each sale.
        </span>
      </label>
      {errors.agreeToTerms && <p className="-mt-3 text-xs text-destructive">{errors.agreeToTerms.message}</p>}

      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="animate-spin" />}
        {isSubmitting ? "Sending..." : previous ? "Resubmit application" : "Submit application"}
      </Button>
    </form>
  );
}