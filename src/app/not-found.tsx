import Link from "next/link";
import Logo from "@/components/shared/Logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-6">
      <div className="max-w-md text-center">
        <Logo className="justify-center" />
        <p className="mt-10 font-heading text-8xl font-extrabold text-primary">404</p>
        <h1 className="mt-4 text-2xl font-bold">This page went missing</h1>
        <p className="mt-2 text-muted-foreground">
          The link might be broken, or the page may have moved. Let&apos;s get you back to
          browsing.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Button asChild>
            <Link href="/">Back to home</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/explore">Explore products</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}