"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BadgeCheck, Clock, Loader2, ShieldAlert, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";

type VerificationStatus = {
  verification: {
    status?: "pending" | "verified" | "rejected";
    rejectionReason?: string;
    submittedAt?: string;
    reviewedAt?: string;
  } | null;
  approvedProducts: number;
  requiredProducts: number;
  eligible: boolean;
};

const requestSchema = z.object({
  portfolioUrl: z.string().trim().url("Add a link to your website or portfolio"),
  note: z
    .string()
    .trim()
    .min(30, "Tell us a bit about yourself and your work (at least 30 characters)")
    .max(500, "Keep it under 500 characters"),
});

type RequestValues = z.infer<typeof requestSchema>;

function RequestForm({ onSent }: { onSent: () => void }) {
  const { register, handleSubmit, watch, formState } = useForm<RequestValues>({
    resolver: zodResolver(requestSchema),
    defaultValues: { portfolioUrl: "", note: "" },
  });
  const { errors } = formState;

  const send = useMutation({
    mutationFn: (values: RequestValues) => apiFetch("/verification", { method: "POST", auth: true, body: values }),
    onSuccess: () => {
      toast.success("Request sent. An admin will review your store soon.");
      onSent();
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <form onSubmit={handleSubmit((v) => send.mutate(v))} noValidate className="mt-5 space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="portfolioUrl" className="text-sm font-medium text-ink">
          Website or portfolio
        </label>
        <Input id="portfolioUrl" type="url" placeholder="https://dribbble.com/yourname" {...register("portfolioUrl")} />
        {errors.portfolioUrl && <p className="text-xs text-destructive">{errors.portfolioUrl.message}</p>}
      </div>
      <div className="space-y-1.5">
        <div className="flex justify-between">
          <label htmlFor="note" className="text-sm font-medium text-ink">
            About your work
          </label>
          <span className="text-xs text-muted-foreground">{watch("note").length}/500</span>
        </div>
        <textarea
          id="note"
          rows={4}
          maxLength={500}
          placeholder="How long you've been making these, who you make them for, where else you sell."
          {...register("note")}
          className="w-full resize-none rounded-md border bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        />
        {errors.note && <p className="text-xs text-destructive">{errors.note.message}</p>}
      </div>
      <Button type="submit" disabled={send.isPending}>
        {send.isPending ? <Loader2 className="animate-spin" /> : <ShieldCheck />}
        Request verification
      </Button>
    </form>
  );
}

export default function VerificationCard() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["my-verification"],
    queryFn: () => apiFetch<VerificationStatus>("/verification/me", { auth: true }).then((res) => res.data),
  });

  if (isLoading || !data) return <Skeleton className="mt-6 h-48 rounded-2xl" />;

  const v = data.verification;
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["my-verification"] });

  return (
    <section className="mt-6 rounded-2xl border bg-card p-6">
      <div className="flex items-start gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-teal/10 text-teal">
          <BadgeCheck className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-heading text-lg font-semibold text-ink">Verified seller badge</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Verified stores show a check mark next to their name on every product, so buyers know an admin has looked at
            their work.
          </p>

          {v?.status === "verified" && (
            <p className="mt-4 inline-flex items-center gap-2 rounded-xl bg-teal/10 px-4 py-2.5 text-sm font-medium text-teal">
              <BadgeCheck className="size-4" /> Your store is verified
              {v.reviewedAt && <span className="font-normal text-muted-foreground">since {formatDate(v.reviewedAt)}</span>}
            </p>
          )}

          {v?.status === "pending" && (
            <p className="mt-4 inline-flex items-center gap-2 rounded-xl bg-chart-4/15 px-4 py-2.5 text-sm text-ink">
              <Clock className="size-4 text-[#a66f0f]" /> Under review
              {v.submittedAt && <span className="text-muted-foreground">· sent {formatDate(v.submittedAt)}</span>}
            </p>
          )}

          {v?.status === "rejected" && (
            <div className="mt-4 rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm">
              <p className="flex items-center gap-2 font-medium text-destructive">
                <ShieldAlert className="size-4" /> Your last request wasn&apos;t approved
              </p>
              {v.rejectionReason && <p className="mt-1 text-ink">{v.rejectionReason}</p>}
              <p className="mt-1 text-muted-foreground">Update your details below and send it again.</p>
            </div>
          )}

          {(!v?.status || v.status === "rejected") &&
            (data.eligible ? (
              <RequestForm onSent={refresh} />
            ) : (
              <p className="mt-4 rounded-xl bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
                You need at least {data.requiredProducts} approved product to apply ({data.approvedProducts} so far).{" "}
                <Link href="/dashboard/seller/products/add" className="font-medium text-primary hover:underline">
                  Add a product
                </Link>
              </p>
            ))}
        </div>
      </div>
    </section>
  );
}