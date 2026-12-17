import { Star } from "lucide-react";

type RatingBadgeProps = {
  value: number;
  count: number;
};

export default function RatingBadge({ value, count }: RatingBadgeProps) {
  if (!count) {
    return <span className="text-xs text-muted-foreground">No ratings yet</span>;
  }

  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <Star className="size-4 fill-chart-4 text-chart-4" />
      <span className="font-semibold">{value.toFixed(1)}</span>
      <span className="text-muted-foreground">({count})</span>
    </span>
  );
}