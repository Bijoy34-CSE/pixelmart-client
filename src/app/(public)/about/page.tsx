import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, LockKeyhole, Percent, ShieldCheck, Sparkles, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About | PixelMart",
  description: "Why PixelMart exists and how it works for buyers and sellers.",
};

const PRINCIPLES = [
  {
    icon: ShieldCheck,
    title: "Every product is reviewed",
    text: "An admin checks each listing before it goes live, so the catalog stays useful instead of noisy.",
  },
  {
    icon: Percent,
    title: "Sellers keep 90%",
    text: "One flat 10% platform fee. No listing fees, no monthly plans, no surprises in the payout.",
  },
  {
    icon: LockKeyhole,
    title: "Files stay private",
    text: "Downloads use links that expire after a minute, and only people who paid can request one.",
  },
];

const STEPS = {
  buyers: [
    { icon: Sparkles, text: "Search, filter, or describe what you need to the AI assistant." },
    { icon: BadgeCheck, text: "Pay securely with Stripe. Verified reviews come only from real buyers." },
    { icon: ArrowRight, text: "Download right away and get the seller's future updates for free." },
  ],
  sellers: [
    { icon: BadgeCheck, text: "Apply with your store details. An admin approves your account." },
    { icon: Upload, text: "Upload your file, previews and price. We review it and publish it." },
    { icon: Percent, text: "Track sales, earnings and reviews from your own dashboard." },
  ],
};

export default function AboutPage() {
  return (
    <>
      <section className="page-container py-20">
        <p className="text-sm font-semibold tracking-widest text-primary uppercase">About PixelMart</p>
        <h1 className="mt-4 max-w-4xl font-heading text-4xl font-bold tracking-tight text-ink sm:text-6xl">
          A smaller, better-kept marketplace for the files people build with.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          UI kits, templates, source code, fonts and e-books from independent creators. PixelMart started as a university
          full-stack project with one question: what would a digital marketplace look like if quality and fairness came
          first?
        </p>
      </section>

      <section className="border-y bg-card">
        <div className="page-container grid gap-10 py-16 md:grid-cols-3">
          {PRINCIPLES.map(({ icon: Icon, title, text }) => (
            <div key={title}>
              <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-5" />
              </span>
              <h2 className="mt-5 font-heading text-xl font-semibold text-ink">{title}</h2>
              <p className="mt-2 leading-relaxed text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="page-container grid gap-8 py-20 lg:grid-cols-2">
        {(["buyers", "sellers"] as const).map((group) => (
          <div key={group} className="rounded-3xl border bg-card p-8">
            <h2 className="font-heading text-2xl font-semibold text-ink">For {group}</h2>
            <ol className="mt-6 space-y-5">
              {STEPS[group].map(({ icon: Icon, text }, i) => (
                <li key={text} className="flex gap-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-sm font-semibold text-white">
                    {i + 1}
                  </span>
                  <p className="flex items-start gap-2 pt-1.5 text-muted-foreground">
                    <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
                    {text}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </section>

      <section className="page-container pb-24">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-ink p-10 text-white sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-2xl font-semibold">Have something worth selling?</h2>
            <p className="mt-2 text-white/70">Apply in two minutes. We review every application by hand.</p>
          </div>
          <div className="flex gap-3">
            <Button asChild variant="outline" className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white">
              <Link href="/explore">Browse products</Link>
            </Button>
            <Button asChild>
              <Link href="/become-seller">
                Become a seller <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}