import { Download, Eye, HandCoins, ShieldCheck } from "lucide-react";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";

const reasons = [
  {
    icon: ShieldCheck,
    title: "Secure purchases",
    text: "Payments are created and verified by our backend, so an order is only marked paid when Stripe confirms it.",
  },
  {
    icon: Download,
    title: "Instant downloads",
    text: "Files are stored privately and unlocked for you the moment payment clears. No waiting on email.",
  },
  {
    icon: HandCoins,
    title: "Creator-friendly selling",
    text: "Sellers keep 90% of every sale and get a dashboard with sales, earnings and reviews in one place.",
  },
  {
    icon: Eye,
    title: "Transparent product info",
    text: "Every listing is reviewed before it goes live and shows file type, size, update date and verified reviews.",
  },
];

export default function WhyChoose() {
  return (
    <section className="bg-ink py-20">
      <div className="page-container grid gap-12 lg:grid-cols-[1fr_1.3fr]">
        <SectionHeading
          light
          eyebrow="Why PixelMart"
          title="A marketplace that's fair to both sides"
          description="Buyers get reviewed, well-documented assets. Creators get a fair share and the tools to run their store."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          {reasons.map((reason, i) => (
            <Reveal key={reason.title} delay={i * 0.06}>
              <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-6">
                <reason.icon className="size-7 text-primary" />
                <h3 className="mt-4 text-lg font-semibold text-white">{reason.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">{reason.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}