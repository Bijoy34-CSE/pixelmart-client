import { BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";

type VerifiedBadgeProps = { variant?: "icon" | "pill"; className?: string };

// icon next to a name in tight spots; pill where there's room to say it in words
export default function VerifiedBadge({ variant = "icon", className }: VerifiedBadgeProps) {
  if (variant === "pill") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full bg-teal/15 px-2.5 py-1 text-xs font-semibold text-teal",
          className
        )}
      >
        <BadgeCheck className="size-4" /> Verified seller
      </span>
    );
  }

  return (
    <span title="Verified seller" className={cn("inline-flex shrink-0 text-teal", className)}>
      <BadgeCheck className="size-4" aria-hidden />
      <span className="sr-only">Verified seller</span>
    </span>
  );
}