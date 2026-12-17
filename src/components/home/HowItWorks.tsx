import { CreditCard, Download, Search } from "lucide-react";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";

const steps = [
  {
    icon: Search,
    title: "Find the right asset",
    text: "Search by name, creator or software, then narrow it down by price, rating and file type.",
  },
  {
    icon: CreditCard,
    title: "Pay securely",
    text: "Checkout runs through Stripe and every payment is verified on our server before your order is marked paid.",
  },
  {
    icon: Download,
    title: "Download instantly",
    text: "Your files show up in your dashboard right away, with short-lived links that only work for you.",
  },
];

export default function HowItWorks() {
  return (
    <section className="page-container py-20">
      <SectionHeading eyebrow="How it works" title="From search to download in three steps" />
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {steps.map((step, i) => (
          <Reveal key={step.title} delay={i * 0.08}>
            <div className="relative h-full rounded-3xl border bg-card p-7">
              <span className="font-heading text-5xl font-extrabold text-muted">0{i + 1}</span>
              <span className="mt-4 grid size-12 place-items-center rounded-xl bg-teal/15 text-teal">
                <step.icon className="size-6" />
              </span>
              <h3 className="mt-5 text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}