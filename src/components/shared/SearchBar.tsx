"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SearchBarProps = {
  defaultValue?: string;
  // other active filters on the explore page, kept when the search term changes
  baseParams?: Record<string, string>;
  placeholder?: string;
  className?: string;
};

export default function SearchBar({
  defaultValue = "",
  baseParams = {},
  placeholder = "Search UI kits, templates, creators or software...",
  className,
}: SearchBarProps) {
  const router = useRouter();
  const [value, setValue] = useState(defaultValue);

  useEffect(() => setValue(defaultValue), [defaultValue]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(baseParams);
    params.delete("page");

    const term = value.trim();
    if (term) params.set("search", term);
    else params.delete("search");

    const qs = params.toString();
    router.push(qs ? `/explore?${qs}` : "/explore");
  };

  return (
    <form onSubmit={handleSubmit} role="search" className={cn("relative", className)}>
      <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label="Search products"
        className="h-14 w-full rounded-full border bg-card pl-12 pr-32 text-sm shadow-sm outline-none transition-shadow placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/15"
      />
      <Button type="submit" className="absolute right-2 top-1/2 h-10 -translate-y-1/2 rounded-full px-6">
        Search
      </Button>
    </form>
  );
}