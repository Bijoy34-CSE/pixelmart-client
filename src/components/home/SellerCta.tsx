import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Reveal from "@/components/shared/Reveal";

export default function SellerCta() {
  return (
    <section className="page-container py-20">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] bg-primary px-8 py-14 text-primary-foreground sm:px-14">
          {/* two soft circles so the block doesn't feel flat */}
          <div className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-24 right-40 size-56 rounded-full bg-white/10" />

          <div className="relative max-w-xl">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">Turn the things you make into income</h2>
            <p className="mt-4 text-white/85">
              Apply once, publish as many products as you like, and keep 90% of every sale.
              We handle payments and file delivery.
            </p>
            <Button asChild size="lg" variant="secondary" className="mt-8">
              <Link href="/become-seller">
                Become a seller <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}