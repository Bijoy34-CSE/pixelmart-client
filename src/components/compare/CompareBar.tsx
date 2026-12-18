"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMounted } from "@/hooks/useMounted";
import { MAX_COMPARE, useCompare } from "@/store/compare";

export default function CompareBar() {
  const pathname = usePathname();
  const mounted = useMounted();
  const items = useCompare((s) => s.items);
  const remove = useCompare((s) => s.remove);
  const clear = useCompare((s) => s.clear);

  const visible = mounted && items.length > 0 && pathname !== "/compare";
  const href = `/compare?ids=${items.map((i) => i._id).join(",")}`;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 30 }}
          className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4"
        >
          <div
            role="region"
            aria-label="Products to compare"
            className="pointer-events-auto flex items-center gap-3 rounded-2xl bg-ink p-3 text-white shadow-2xl ring-1 ring-white/10"
          >
            <div className="flex gap-2">
              {Array.from({ length: MAX_COMPARE }).map((_, i) => {
                const item = items[i];
                return item ? (
                  <div key={item._id} className="group relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.thumbnail}
                      alt={item.name}
                      title={item.name}
                      className="h-11 w-14 rounded-lg bg-white/10 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => remove(item._id)}
                      aria-label={`Remove ${item.name}`}
                      className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-white text-ink shadow"
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                ) : (
                  <div
                    key={`empty-${i}`}
                    className="grid h-11 w-14 place-items-center rounded-lg border border-dashed border-white/25 text-white/40"
                  >
                    <Plus className="size-4" />
                  </div>
                );
              })}
            </div>

            <p className="hidden text-sm text-white/70 sm:block">
              {items.length < 2 ? "Pick one more to compare" : `${items.length} of ${MAX_COMPARE} selected`}
            </p>

            <Button asChild size="sm" disabled={items.length < 2} className={items.length < 2 ? "pointer-events-none opacity-50" : ""}>
              <Link href={href} aria-disabled={items.length < 2}>
                Compare
              </Link>
            </Button>
            <button type="button" onClick={clear} className="text-xs text-white/60 hover:text-white">
              Clear
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}