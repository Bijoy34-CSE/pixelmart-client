import type { Metadata } from "next";
import Link from "next/link";
import { BadgePercent, ChartLine, ShieldCheck, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import ApplicationPanel from "@/components/seller/ApplicationPanel";
import { getServerSession } from "@/lib/session";
import { apiFetch } from "@/lib/api";
import type { Category } from "@/types/product";

export const metadata: Metadata = { title: "Become a seller" };

const perks = [
  { icon: BadgePercent, title: "Keep 90% of every sale", text: "A flat 10% platform fee. No listing fees, no monthly plans." },
  { icon: ShieldCheck, title: "We handle payments and delivery", text: "Stripe checkout and private, signed downloads for every buyer." },
  { icon: ChartLine, title: "A real seller dashboard", text: "Sales, earnings, ratings and monthly charts from live data." },
  { icon: Upload, title: "Publish in minutes", text: "Upload your file and previews; we review it and it goes live." },
];

const steps = ["Apply with your store details", "An admin reviews your application", "Upload products and start selling"];

export default async function BecomeSellerPage() {
  const session = await getServerSession();
  const role = session?.user.role as string | undefined;

  const categories = await apiFetch<Category[]>("/categories", { cache: "no-store" })
    .then((res) => res.data.map((category) => category.name))
    .catch(() => []);

  return (
    <section className="page-container py-14 lg:py-20">
      <div className="grid gap-12 lg:grid-cols-[1fr_480px]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Sell on PixelMart</p>
          <h1 className="mt-3 text-4xl font-extrabold leading-tight sm:text-5xl">
            Your work deserves a <span className="text-primary">fair storefront</span>
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">
            Join independent designers and developers who sell templates, kits, fonts and code to
            buyers who are looking for exactly that.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {perks.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border bg-card p-5">
                <Icon className="size-6 text-primary" />
                <h3 className="mt-3 font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>

          <ol className="mt-10 space-y-3">
            {steps.map((step, i) => (
              <li key={step} className="flex items-center gap-3 text-sm">
                <span className="grid size-7 place-items-center rounded-full bg-ink text-xs font-bold text-white">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="h-fit rounded-3xl border bg-card p-6 shadow-sm sm:p-8 lg:sticky lg:top-24">
          <h2 className="text-2xl font-bold">Seller application</h2>
          <p className="mt-1 mb-6 text-sm text-muted-foreground">Takes about two minutes.</p>

          {!session ? (
            <div className="rounded-2xl bg-muted/60 p-6 text-center">
              <p className="text-sm text-muted-foreground">Log in with a buyer account to apply.</p>
              <div className="mt-4 flex justify-center gap-3">
                <Button asChild>
                  <Link href="/login?redirect=/become-seller">Log in to apply</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/register">Create account</Link>
                </Button>
              </div>
            </div>
          ) : role === "admin" ? (
            <p className="rounded-2xl bg-muted/60 p-6 text-sm text-muted-foreground">
              Admin accounts review applications instead of submitting them. You can find them under
              Seller Applications in your dashboard.
            </p>
          ) : (
            <ApplicationPanel categories={categories} />
          )}
        </div>
      </div>
    </section>
  );
}