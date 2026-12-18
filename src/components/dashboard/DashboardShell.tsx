"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, LogOut, Menu } from "lucide-react";
import Logo from "@/components/shared/Logo";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { dashboardNav } from "@/lib/dashboard-nav";
import { cn } from "@/lib/utils";
import type { SessionUser } from "@/types/user";

type DashboardShellProps = {
  user: SessionUser;
  children: React.ReactNode;
};

export default function DashboardShell({ user, children }: DashboardShellProps) {
  const pathname = usePathname();
  const { logout } = useCurrentUser();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = dashboardNav[user.role];
  const baseHref = `/dashboard/${user.role}`;

  // "Overview" must match exactly, otherwise it would light up on every sub-page.
  // the longest matching link wins, so "My Products" doesn't stay active on "Add Product"
  const activeHref = links
    .filter((link) => (link.href === baseHref ? pathname === baseHref : pathname.startsWith(link.href)))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  const words = user.name.trim().split(/\s+/).filter(Boolean);
  const initials =
    words.length > 1 ? (words[0][0] + words[words.length - 1][0]).toUpperCase() : user.name.slice(0, 2).toUpperCase();

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between">
        <Logo light />
        <span className="rounded-full bg-sidebar-accent px-2.5 py-0.5 text-xs font-medium capitalize text-sidebar-foreground">
          {user.role}
        </span>
      </div>

      <nav className="mt-10 flex-1 space-y-1">
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              activeHref === href
                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            )}
          >
            <Icon className="size-[18px]" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="space-y-3 border-t border-sidebar-border pt-5">
        <div className="flex items-center gap-3">
          <Avatar className="size-10">
            <AvatarImage src={user.image ?? undefined} alt={user.name} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">{user.name}</p>
            <p className="truncate text-xs text-sidebar-foreground/60">{user.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-white"
        >
          <LogOut className="size-[18px]" /> Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[272px_1fr]">
      <aside className="sticky top-0 hidden h-screen bg-sidebar p-5 lg:block">{sidebar}</aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur-md sm:px-8">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open dashboard menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 border-0 bg-sidebar p-5">
              <SheetTitle className="sr-only">Dashboard menu</SheetTitle>
              {sidebar}
            </SheetContent>
          </Sheet>

          <p className="text-sm font-medium capitalize text-muted-foreground">{user.role} dashboard</p>

          <div className="ml-auto flex items-center gap-3">
            <Button asChild variant="outline" size="sm">
              <Link href="/">
                View store <ArrowUpRight />
              </Link>
            </Button>
            <Avatar className="size-9 border">
              <AvatarImage src={user.image ?? undefined} alt={user.name} />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
          </div>
        </header>

        <main className="px-4 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}