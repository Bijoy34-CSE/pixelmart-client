"use client";

import { useEffect, useRef } from "react";
import { animate, useInView } from "motion/react";
import type { LucideIcon } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

type StatCardProps = {
  label: string;
  value: number;
  icon: LucideIcon;
  kind?: "number" | "currency" | "rating";
  hint?: string;
  tone?: "primary" | "teal" | "ink" | "gold";
};

const tones = {
  primary: "bg-primary/10 text-primary",
  teal: "bg-teal/15 text-teal",
  ink: "bg-ink/10 text-ink",
  gold: "bg-chart-4/20 text-[#a66f0f]",
};

const formatValue = (value: number, kind: StatCardProps["kind"]) => {
  if (kind === "currency") return formatPrice(value);
  if (kind === "rating") return value.toFixed(1);
  return Math.round(value).toLocaleString();
};

export default function StatCard({ label, value, icon: Icon, kind = "number", hint, tone = "primary" }: StatCardProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  // counts up from zero the first time the card scrolls into view
  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 0.9,
      ease: "easeOut",
      onUpdate: (latest) => {
        if (ref.current) ref.current.textContent = formatValue(latest, kind);
      },
    });
    return () => controls.stop();
  }, [inView, value, kind]);

  return (
    <div className="rounded-2xl border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className={cn("grid size-9 place-items-center rounded-xl", tones[tone])}>
          <Icon className="size-[18px]" />
        </span>
      </div>
      <p className="mt-3 font-heading text-3xl font-bold">
        <span ref={ref}>{formatValue(0, kind)}</span>
      </p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}