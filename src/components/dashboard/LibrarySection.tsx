"use client";

import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Sparkles } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import DownloadButton from "./DownloadButton";
import { apiFetch } from "@/lib/api";
import { formatDate, formatFileSize } from "@/lib/format";
import type { LibraryItem } from "@/types/order";

export default function LibrarySection() {
  const { data: items = [], isLoading } = useQuery({
    queryKey: ["my-library"],
    queryFn: () => apiFetch<LibraryItem[]>("/orders/my/library", { auth: true }).then((res) => res.data),
  });

  if (isLoading) {
    return (
      <div className="mb-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-2xl" />
        ))}
      </div>
    );
  }

  if (items.length === 0) return null;

  return (
    <section className="mb-10">
      <h2 className="text-lg font-semibold">Your library</h2>
      <p className="text-sm text-muted-foreground">Everything you own. Download as often as you need.</p>

      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <article key={item.productId} className="flex gap-4 rounded-2xl border bg-card p-4">
            <span className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-xl bg-muted">
              <Image src={item.thumbnail} alt="" fill sizes="96px" className="object-cover" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              {item.slug ? (
                <Link href={`/products/${item.slug}`} className="truncate font-semibold hover:text-primary">
                  {item.name}
                </Link>
              ) : (
                <p className="truncate font-semibold">{item.name}</p>
              )}
              <p className="text-xs text-muted-foreground">
                {item.fileType}
                {item.fileSize ? ` · ${formatFileSize(item.fileSize)}` : ""} · bought {formatDate(item.purchasedAt)}
              </p>

              {item.updateCount > 0 && item.latestUpdate && (
                <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-teal/10 px-2 py-1.5 text-xs text-teal">
                  <Sparkles className="mt-0.5 size-3.5 shrink-0" />
                  <span>
                    <span className="font-semibold">Updated:</span> {item.latestUpdate.note}
                  </span>
                </p>
              )}

              <div className="mt-auto pt-3">
                <DownloadButton productId={item.productId} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}