"use client";

import { motion } from "motion/react";
import { GitCompareArrows } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useMounted } from "@/hooks/useMounted";
import { MAX_COMPARE, useCompare } from "@/store/compare";
import { cn } from "@/lib/utils";

type CompareToggleProps = {
  product: { _id: string; slug: string; name: string; thumbnail: string; category?: { name: string } | null };
  variant?: "icon" | "full";
  className?: string;
};

export default function CompareToggle({ product, variant = "icon", className }: CompareToggleProps) {
  const mounted = useMounted();
  const selected = useCompare((s) => s.items.some((i) => i._id === product._id));
  const toggle = useCompare((s) => s.toggle);
  // the list lives in localStorage, so wait for the browser before showing the selected state
  const active = mounted && selected;
  const label = active ? "Remove from comparison" : "Add to comparison";

  const handleClick = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const result = toggle({
      _id: product._id,
      slug: product.slug,
      name: product.name,
      thumbnail: product.thumbnail,
      category: product.category?.name,
    });
    if (result === "full") {
      toast.info(`You can compare up to ${MAX_COMPARE} products`, {
        description: "Remove one from the bar at the bottom to add this one.",
      });
    }
  };

  if (variant === "full") {
    return (
      <Button type="button" variant="ghost" onClick={handleClick} aria-pressed={active} className={cn("w-full", className)}>
        <GitCompareArrows className={cn(active && "text-primary")} />
        {active ? "In your comparison" : "Add to compare"}
      </Button>
    );
  }

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      whileTap={{ scale: 0.85 }}
      aria-label={label}
      aria-pressed={active}
      title={label}
      className={cn(
        "grid size-9 place-items-center rounded-full shadow-sm backdrop-blur transition-colors",
        active ? "bg-ink text-white" : "bg-card/90 text-ink hover:bg-card",
        className
      )}
    >
      <GitCompareArrows className="size-4" />
    </motion.button>
  );
}