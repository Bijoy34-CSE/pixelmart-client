import type { Metadata } from "next";
import Link from "next/link";
import { ShieldX } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Access denied" };

export default function UnauthorizedPage() {
  return (
    <section className="page-container grid min-h-[70vh] place-items-center py-16">
      <div className="max-w-md text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
          <ShieldX className="size-7" />
        </span>
        <h1 className="mt-6 text-3xl font-bold">You don&apos;t have access here</h1>
        <p className="mt-3 text-muted-foreground">
          Your account role doesn&apos;t include this area of PixelMart. If you think that&apos;s a
          mistake, reach out and we&apos;ll sort it out.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Button asChild>
            <Link href="/">Go home</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/contact">Contact support</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}