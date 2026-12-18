"use client";

import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useMounted } from "@/hooks/useMounted";
import { useWishlist } from "@/hooks/useWishlist";
import { cn } from "@/lib/utils";

type WishlistButtonProps = {
  productId: string;
  variant?: "icon" | "full";
  className?: string;
};

export default function WishlistButton({ productId, variant = "icon", className }: WishlistButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const mounted = useMounted();
  const { isBuyer, isGuest, sessionLoading, isSaved, toggle } = useWishlist();

  // sellers and admins can't buy, so the heart would only confuse them
  if (!mounted || sessionLoading || (!isBuyer && !isGuest)) return null;

  const saved = isSaved(productId);
  const label = saved ? "Remove from wishlist" : "Save to wishlist";

  const handleClick = (event: React.MouseEvent) => {
    // the card around this button is a link; don't open the product
    event.preventDefault();
    event.stopPropagation();

    if (isGuest) {
      toast.info("Log in to save products");
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    toggle(productId);
  };

  if (variant === "full") {
    return (
      <Button
        type="button"
        size="lg"
        variant="ghost"
        onClick={handleClick}
        aria-pressed={saved}
        className={cn("w-full", className)}
      >
        <Heart className={cn("transition-colors", saved && "fill-primary text-primary")} />
        {saved ? "Saved to wishlist" : "Save to wishlist"}
      </Button>
    );
  }

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      whileTap={{ scale: 0.85 }}
      aria-label={label}
      aria-pressed={saved}
      title={label}
      className={cn(
        "grid size-9 place-items-center rounded-full bg-card/90 shadow-sm backdrop-blur transition-colors hover:bg-card",
        className
      )}
    >
      <motion.span
        key={saved ? "saved" : "empty"}
        initial={{ scale: saved ? 0.5 : 1 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 15 }}
      >
        <Heart className={cn("size-4", saved ? "fill-primary text-primary" : "text-ink")} />
      </motion.span>
    </motion.button>
  );
}