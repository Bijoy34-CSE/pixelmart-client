"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

type StatusCardProps = {
  icon: React.ReactNode;
  tone: "success" | "warning" | "danger";
  title: string;
  description: string;
  children?: React.ReactNode;
};

const tones = {
  success: "bg-teal/15 text-teal",
  warning: "bg-chart-4/20 text-chart-4",
  danger: "bg-destructive/10 text-destructive",
};

export default function StatusCard({ icon, tone, title, description, children }: StatusCardProps) {
  return (
    <section className="page-container grid min-h-[70vh] place-items-center py-16">
      <div className="w-full max-w-lg rounded-3xl border bg-card p-8 text-center shadow-sm">
        <motion.span
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          className={cn("mx-auto grid size-16 place-items-center rounded-2xl", tones[tone])}
        >
          {icon}
        </motion.span>
        <h1 className="mt-6 text-2xl font-bold sm:text-3xl">{title}</h1>
        <p className="mt-2 text-muted-foreground">{description}</p>
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}