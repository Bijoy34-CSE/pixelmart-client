"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, Power, TicketPercent, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import CopyText from "@/components/admin/CopyText";
import { TableCard, td, th } from "@/components/admin/TableToolbar";
import { apiFetch } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import type { Coupon } from "@/types/coupon";

const optionalNumber = (label: string, { min = 0, integer = false } = {}) =>
  z
    .string()
    .trim()
    .refine((v) => v === "" || (!Number.isNaN(Number(v)) && Number(v) >= min), `${label} must be ${min} or more`)
    .refine((v) => !integer || v === "" || Number.isInteger(Number(v)), `${label} must be a whole number`);

const couponSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9]{4,20}$/, "Use 4 to 20 letters or numbers, no spaces"),
    type: z.enum(["percent", "fixed"]),
    value: z
      .string()
      .trim()
      .refine((v) => Number(v) > 0, "Enter a discount above 0"),
    minSubtotal: optionalNumber("Minimum spend"),
    maxUses: optionalNumber("Usage limit", { min: 1, integer: true }),
    expiresAt: z
      .string()
      .refine((v) => v === "" || new Date(`${v}T23:59:59`).getTime() > Date.now(), "Pick a date in the future"),
  })
  .refine((d) => d.type !== "percent" || Number(d.value) <= 90, { message: "At most 90%", path: ["value"] })
  .refine((d) => d.type !== "fixed" || Number(d.value) <= 500, { message: "At most $500", path: ["value"] });

type CouponForm = z.infer<typeof couponSchema>;

// what a buyer would actually experience with this code right now
const couponState = (c: Coupon) => {
  if (c.active === false) return "off";
  if (c.expiresAt && new Date(c.expiresAt).getTime() <= Date.now()) return "expired";
  if (c.maxUses && (c.usedCount ?? 0) >= c.maxUses) return "used up";
  return "active";
};

const today = () => new Date().toISOString().slice(0, 10);

function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-ink">{label}</label>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export default function SellerCouponsPage() {
  const queryClient = useQueryClient();
  const [deleting, setDeleting] = useState<Coupon | null>(null);

  const { data: coupons = [], isLoading } = useQuery({
    queryKey: ["seller-coupons"],
    queryFn: () => apiFetch<Coupon[]>("/coupons/mine", { auth: true }).then((res) => res.data),
  });

  const form = useForm<CouponForm>({
    resolver: zodResolver(couponSchema),
    defaultValues: { code: "", type: "percent", value: "", minSubtotal: "", maxUses: "", expiresAt: "" },
  });
  const { register, handleSubmit, watch, reset, formState } = form;
  const { errors } = formState;
  const type = watch("type");

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["seller-coupons"] });

  const create = useMutation({
    mutationFn: (values: CouponForm) =>
      apiFetch<Coupon>("/coupons", {
        method: "POST",
        auth: true,
        body: {
          code: values.code,
          type: values.type,
          value: Number(values.value),
          minSubtotal: values.minSubtotal ? Number(values.minSubtotal) : 0,
          maxUses: values.maxUses ? Number(values.maxUses) : null,
          // the end of the chosen day, in the seller's own time zone
          expiresAt: values.expiresAt ? new Date(`${values.expiresAt}T23:59:59`).toISOString() : null,
        },
      }),
    onSuccess: (res) => {
      toast.success(`${res.data.code} is live. Share it with your buyers.`);
      reset();
      refresh();
    },
    onError: (error) => toast.error(error.message),
  });

  const toggle = useMutation({
    mutationFn: (c: Coupon) =>
      apiFetch(`/coupons/${c.code}`, { method: "PATCH", auth: true, body: { active: c.active === false } }),
    onSuccess: (res) => {
      toast.success(res.message);
      refresh();
    },
    onError: (error) => toast.error(error.message),
  });

  const remove = useMutation({
    mutationFn: (c: Coupon) => apiFetch(`/coupons/${c.code}`, { method: "DELETE", auth: true }),
    onSuccess: (res) => {
      toast.success(res.message);
      setDeleting(null);
      refresh();
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <>
      <PageHeader
        title="Coupons"
        description="Create discount codes for your products. The discount comes out of your share of those items."
      />

      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <form
          onSubmit={handleSubmit((values) => create.mutate(values))}
          noValidate
          className="h-fit space-y-4 rounded-2xl border bg-card p-6"
        >
          <h2 className="flex items-center gap-2 font-semibold text-ink">
            <TicketPercent className="size-4 text-primary" /> New coupon
          </h2>

          <Field label="Code" error={errors.code?.message} hint="Buyers type this at checkout.">
            <Input {...register("code")} placeholder="SPRING25" className="font-mono uppercase" maxLength={20} autoComplete="off" />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Type">
              <select
                {...register("type")}
                className="h-9 w-full rounded-md border bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                <option value="percent">Percent off</option>
                <option value="fixed">Fixed amount</option>
              </select>
            </Field>
            <Field label={type === "percent" ? "Percent" : "Amount ($)"} error={errors.value?.message}>
              <Input {...register("value")} type="number" inputMode="decimal" min={1} step={type === "percent" ? 1 : 0.5} placeholder={type === "percent" ? "20" : "5"} />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Minimum spend ($)" error={errors.minSubtotal?.message}>
              <Input {...register("minSubtotal")} type="number" inputMode="decimal" min={0} placeholder="None" />
            </Field>
            <Field label="Usage limit" error={errors.maxUses?.message}>
              <Input {...register("maxUses")} type="number" inputMode="numeric" min={1} placeholder="Unlimited" />
            </Field>
          </div>

          <Field label="Expires on" error={errors.expiresAt?.message} hint="Leave empty to keep it running.">
            <Input {...register("expiresAt")} type="date" min={today()} />
          </Field>

          <p className="rounded-lg bg-muted/60 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
            Minimum spend counts only your products in the buyer&apos;s cart. Each buyer can use a code once.
          </p>

          <Button type="submit" className="w-full" disabled={create.isPending}>
            {create.isPending ? <Loader2 className="animate-spin" /> : <Plus />}
            Create coupon
          </Button>
        </form>

        <div>
          {isLoading ? (
            <Skeleton className="h-80 rounded-2xl" />
          ) : coupons.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
              <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
                <TicketPercent className="size-5" />
              </span>
              <h2 className="mt-4 font-heading text-lg font-semibold text-ink">No coupons yet</h2>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Create a code on the left and share it on social media or with returning buyers.
              </p>
            </div>
          ) : (
            <TableCard>
              <thead className="border-b bg-muted/40">
                <tr>
                  <th className={th}>Code</th>
                  <th className={th}>Discount</th>
                  <th className={th}>Min. spend</th>
                  <th className={th}>Used</th>
                  <th className={th}>Expires</th>
                  <th className={th}>Status</th>
                  <th className={`${th} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {coupons.map((c) => {
                  const state = couponState(c);
                  return (
                    <tr key={c.code} className="hover:bg-muted/30">
                      <td className={td}>
                        <CopyText value={c.code} />
                      </td>
                      <td className={`${td} font-medium`}>
                        {c.type === "percent" ? `${c.value}% off` : `${formatPrice(c.value)} off`}
                      </td>
                      <td className={`${td} text-muted-foreground`}>
                        {c.minSubtotal ? formatPrice(c.minSubtotal) : "—"}
                      </td>
                      <td className={td}>
                        {c.usedCount ?? 0}
                        <span className="text-muted-foreground"> / {c.maxUses ?? "∞"}</span>
                      </td>
                      <td className={`${td} text-muted-foreground`}>{c.expiresAt ? formatDate(c.expiresAt) : "Never"}</td>
                      <td className={td}>
                        <StatusBadge status={state} />
                      </td>
                      <td className={td}>
                        <div className="flex justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={toggle.isPending}
                            onClick={() => toggle.mutate(c)}
                          >
                            <Power /> {c.active === false ? "Turn on" : "Turn off"}
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            aria-label={`Delete ${c.code}`}
                            onClick={() => setDeleting(c)}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </TableCard>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        loading={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting)}
        destructive
        title={`Delete ${deleting?.code}?`}
        confirmLabel="Delete"
        description={
          (deleting?.usedCount ?? 0) > 0
            ? "Buyers have already used this code, so it will be turned off instead of deleted. Past orders keep their discount."
            : "The code stops working right away and is removed from your list."
        }
      />
    </>
  );
}