import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MapPin } from "lucide-react";
import ContactForm from "@/components/contact/ContactForm";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact | PixelMart",
  description: "Questions about buying, selling or your account? Get in touch.",
};

export default function ContactPage() {
  return (
    <div className="page-container grid gap-12 py-20 lg:grid-cols-[1fr_1.2fr]">
      <div>
        <p className="text-sm font-semibold tracking-widest text-primary uppercase">Contact</p>
        <h1 className="mt-4 font-heading text-4xl font-bold tracking-tight text-ink sm:text-5xl">Talk to a human.</h1>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
          Problem with a download, a question before you buy, or help with your seller application. Send a note and
          we&apos;ll get back to you.
        </p>

        <ul className="mt-10 space-y-5">
          <li className="flex gap-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Mail className="size-5" /></span>
            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <a href={`mailto:${SITE.email}`} className="font-medium text-ink hover:text-primary">{SITE.email}</a>
            </div>
          </li>
          <li className="flex gap-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal/10 text-teal"><Clock className="size-5" /></span>
            <div>
              <p className="text-sm text-muted-foreground">Response time</p>
              <p className="font-medium text-ink">Usually within two working days</p>
            </div>
          </li>
          <li className="flex gap-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-chart-4/15 text-[#a66f0f]"><MapPin className="size-5" /></span>
            <div>
              <p className="text-sm text-muted-foreground">Based in</p>
              <p className="font-medium text-ink">{SITE.location}</p>
            </div>
          </li>
        </ul>

        <p className="mt-10 text-sm text-muted-foreground">
          Want to sell? You can <Link href="/become-seller" className="text-primary hover:underline">apply here</Link>{" "}
          directly.
        </p>
      </div>

      <ContactForm />
    </div>
  );
}