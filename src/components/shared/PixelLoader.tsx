import { cn } from "@/lib/utils";

// same 2x2 grid as the logo; delays make the light travel clockwise
const cells = [
  { color: "bg-primary", delay: 0 },
  { color: "bg-ink", delay: 0.15 },
  { color: "bg-ink", delay: 0.45 },
  { color: "bg-teal", delay: 0.3 },
];

type PixelLoaderProps = {
  label?: string;
  className?: string;
};

export default function PixelLoader({ label = "Loading", className }: PixelLoaderProps) {
  return (
    <div role="status" className={cn("flex flex-col items-center gap-4", className)}>
      <div className="grid size-12 grid-cols-2 gap-1">
        {cells.map((cell, i) => (
          <span
            key={i}
            className={cn("animate-pixel rounded-[4px]", cell.color)}
            style={{ animationDelay: `${cell.delay}s` }}
          />
        ))}
      </div>
      <p className="text-sm font-medium text-muted-foreground">{label}...</p>
    </div>
  );
}