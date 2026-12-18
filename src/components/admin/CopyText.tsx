"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";

export default function CopyText({ value, display }: { value: string; display?: string }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1.5">
      <span className="truncate font-mono text-xs text-ink" title={value}>
        {display ?? value}
      </span>
      <button
        type="button"
        aria-label="Copy"
        onClick={() => navigator.clipboard.writeText(value).then(() => toast.success("Copied"))}
        className="shrink-0 rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-ink"
      >
        <Copy className="size-3.5" />
      </button>
    </span>
  );
}