import Link from "next/link";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  light?: boolean;
};

export default function Logo({ className, light = false }: LogoProps) {
  return (
    <Link href="/" aria-label="PixelMart home" className={cn("flex items-center gap-2", className)}>
      <span
        className={cn(
          "grid size-8 grid-cols-2 gap-0.5 rounded-lg p-1.5",
          light ? "bg-white/10" : "bg-ink"
        )}
      >
        <span className="rounded-[3px] bg-primary" />
        <span className="rounded-[3px] bg-white/90" />
        <span className="rounded-[3px] bg-white/90" />
        <span className="rounded-[3px] bg-teal" />
      </span>
      <span
        className={cn(
          "font-heading text-xl font-bold tracking-tight",
          light ? "text-white" : "text-ink"
        )}
      >
        Pixel<span className="text-primary">Mart</span>
      </span>
    </Link>
  );
}