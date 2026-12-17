"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import SearchBar from "@/components/shared/SearchBar";

const previews = [
  { src: "/seed/products/orbit-dashboard-1.webp", label: "UI Kits", rotate: -4, className: "left-0 top-8 w-[58%]" },
  { src: "/seed/products/nextjs-store-starter-1.webp", label: "Source Code", rotate: 4, className: "right-0 top-0 w-[46%]" },
  { src: "/seed/products/pricing-guide-1.webp", label: "E-books", rotate: 3, className: "left-[6%] bottom-0 w-[42%]" },
  { src: "/seed/products/linea-icons-1.webp", label: "Icons & 3D", rotate: -3, className: "right-[2%] bottom-10 w-[50%]" },
];

const popularSearches = ["Figma", "Next.js", "Pitch deck", "Icons", "Landing page"];

export default function Hero() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden border-b">
      {/* faint dot grid behind the hero */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(var(--color-border)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />

      <div className="page-container relative grid items-center gap-14 py-16 lg:grid-cols-[1.05fr_1fr] lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="size-1.5 rounded-full bg-teal" />
            Marketplace for independent creators
          </span>

          <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-6xl">
            Digital assets that help you <span className="text-primary">ship faster</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted-foreground">
            UI kits, templates, source code, fonts and e-books from people who make things for a
            living. Buy once and download the moment checkout finishes.
          </p>

          <SearchBar className="mt-8 max-w-xl" />

          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted-foreground">Popular:</span>
            {popularSearches.map((term) => (
              <Link
                key={term}
                href={`/explore?search=${encodeURIComponent(term)}`}
                className="rounded-full bg-muted px-3 py-1 text-xs font-medium transition-colors hover:bg-primary/10 hover:text-primary"
              >
                {term}
              </Link>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/explore">
                Explore products <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/become-seller">Start selling</Link>
            </Button>
          </div>
        </motion.div>

        <div className="relative mx-auto h-[360px] w-full max-w-xl sm:h-[440px]">
          {previews.map((item, i) => (
            <motion.div
              key={item.src}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={
                reduceMotion
                  ? { opacity: 1, scale: 1 }
                  : { opacity: 1, scale: 1, y: [0, -10, 0] }
              }
              transition={{
                opacity: { duration: 0.5, delay: 0.15 + i * 0.1 },
                scale: { duration: 0.5, delay: 0.15 + i * 0.1 },
                y: { duration: 6 + i, repeat: Infinity, ease: "easeInOut", delay: i * 0.4 },
              }}
              style={{ rotate: item.rotate }}
              className={`absolute ${item.className}`}
            >
              <div className="relative overflow-hidden rounded-2xl border-4 border-card bg-card shadow-xl">
                <div className="relative aspect-[4/3]">
                  <Image
                    src={item.src}
                    alt={`${item.label} preview`}
                    fill
                    sizes="320px"
                    className="object-cover"
                    priority={i < 2}
                  />
                </div>
                {/* label sits inside the card so overlapping cards never hide it */}
                <span className="absolute left-3 top-3 rounded-full bg-ink/90 px-3 py-1 text-xs font-semibold text-white shadow backdrop-blur">
                  {item.label}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}