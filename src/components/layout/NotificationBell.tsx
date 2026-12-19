"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Bell, CheckCheck, PackageCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { NotificationFeed } from "@/types/notification";

export default function NotificationBell() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useCurrentUser();
  const isBuyer = user?.role === "buyer";
  const key = ["notifications", user?.id];

  const { data } = useQuery({
    queryKey: key,
    queryFn: () => apiFetch<NotificationFeed>("/notifications", { auth: true }).then((res) => res.data),
    enabled: isBuyer,
    refetchInterval: 60_000, // a light poll is plenty for product updates
    refetchOnWindowFocus: true,
  });

  const markRead = useMutation({
    mutationFn: () => apiFetch("/notifications/read", { method: "PATCH", auth: true }),
    onSuccess: () =>
      queryClient.setQueryData<NotificationFeed>(key, (old) =>
        old ? { unreadCount: 0, items: old.items.map((i) => ({ ...i, unread: false })) } : old
      ),
  });

  // only buyers own products, so only they get product updates
  if (!isBuyer) return null;

  const unread = data?.unreadCount ?? 0;
  const items = data?.items ?? [];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        >
          <Bell className="size-5" />
          {unread > 0 && (
            <motion.span
              key={unread}
              initial={{ scale: 0.4 }}
              animate={{ scale: 1 }}
              className="absolute -top-0.5 -right-0.5 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] leading-4 font-semibold text-primary-foreground"
            >
              {unread > 9 ? "9+" : unread}
            </motion.span>
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between px-4 py-3">
          <p className="text-sm font-semibold text-ink">Product updates</p>
          {unread > 0 && (
            <button
              type="button"
              onClick={() => markRead.mutate()}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <CheckCheck className="size-3.5" /> Mark all as read
            </button>
          )}
        </div>
        <DropdownMenuSeparator className="m-0" />

        {items.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-8 text-center">
            <PackageCheck className="size-6 text-muted-foreground" />
            <p className="mt-2 text-sm text-ink">You&apos;re all caught up</p>
            <p className="mt-1 text-xs text-muted-foreground">
              When a seller updates something you bought, it shows up here.
            </p>
          </div>
        ) : (
          <div className="max-h-96 overflow-y-auto">
            {items.map((item) => (
              <DropdownMenuItem
                key={`${item.productId}-${item.createdAt}`}
                onSelect={() => router.push("/dashboard/buyer/purchases")}
                className={cn("flex cursor-pointer items-start gap-3 rounded-none px-4 py-3", item.unread && "bg-primary/5")}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.thumbnail} alt="" className="mt-0.5 aspect-[4/3] w-12 shrink-0 rounded-md bg-muted object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink">{item.name}</span>
                  <span className="mt-0.5 line-clamp-2 block text-xs text-muted-foreground">{item.note}</span>
                  <span className="mt-1 block text-[11px] text-muted-foreground">{formatDate(item.createdAt)}</span>
                </span>
                {item.unread && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />}
              </DropdownMenuItem>
            ))}
          </div>
        )}

        <DropdownMenuSeparator className="m-0" />
        <Link
          href="/dashboard/buyer/purchases"
          className="block px-4 py-2.5 text-center text-xs font-medium text-primary hover:underline"
        >
          Go to my downloads
        </Link>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}