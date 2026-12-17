import { Skeleton } from "@/components/ui/skeleton";

export default function ExploreLoading() {
  return (
    <>
      <div className="border-b bg-sand/60">
        <div className="page-container space-y-4 py-12">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-12 w-96 max-w-full" />
          <Skeleton className="h-14 w-full max-w-2xl rounded-full" />
        </div>
      </div>
      <div className="page-container grid gap-10 py-10 lg:grid-cols-[250px_1fr]">
        <div className="hidden space-y-3 lg:block">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </div>
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-2xl border bg-card">
              <Skeleton className="aspect-[4/3] w-full rounded-none" />
              <div className="space-y-3 p-4">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-9 w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}