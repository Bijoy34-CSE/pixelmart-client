import { cn } from "@/lib/utils";

const styles: Record<string, string> = {
  paid: "bg-teal/15 text-teal",
  completed: "bg-teal/15 text-teal",
  approved: "bg-teal/15 text-teal",
  active: "bg-teal/15 text-teal",
  succeeded: "bg-teal/15 text-teal",
  pending: "bg-chart-4/20 text-[#a66f0f]",
  unpaid: "bg-muted text-muted-foreground",
  cancelled: "bg-muted text-muted-foreground",
  expired: "bg-muted text-muted-foreground",
  archived: "bg-muted text-muted-foreground",
  failed: "bg-destructive/10 text-destructive",
  rejected: "bg-destructive/10 text-destructive",
  blocked: "bg-destructive/10 text-destructive",
  off: "bg-muted text-muted-foreground",
  "used up": "bg-chart-4/20 text-[#a66f0f]",
  removed: "bg-destructive/10 text-destructive",
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
        styles[status] ?? "bg-muted text-muted-foreground"
      )}
    >
      {status}
    </span>
  );
}