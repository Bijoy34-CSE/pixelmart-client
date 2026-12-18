"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, CircleAlert, Loader2, RotateCcw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import ProductCard from "@/components/product/ProductCard";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { AiRecommendation } from "@/types/ai";

const EXAMPLES = [
  "A pitch deck for my startup under $25",
  "Next.js template for a SaaS landing page",
  "Icon set for a mobile banking app",
  "A bold display font for a tech brand",
];

const MAX_LENGTH = 300;

export default function AiAssistant() {
  const [query, setQuery] = useState("");
  const [asked, setAsked] = useState("");

  const mutation = useMutation({
    mutationFn: (text: string) =>
      apiFetch<AiRecommendation>("/ai/recommend", { method: "POST", body: { query: text } }).then((res) => res.data),
  });

  const submit = (text = query) => {
    const trimmed = text.trim();
    if (trimmed.length < 3 || mutation.isPending) return;
    setQuery(trimmed);
    setAsked(trimmed);
    mutation.mutate(trimmed);
  };

  const result = mutation.data;

  return (
    <section className="page-container py-20">
      <div className="overflow-hidden rounded-3xl bg-ink text-white">
        <div className="grid gap-10 p-8 sm:p-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80">
              <Sparkles className="size-3.5 text-chart-4" /> AI shopping assistant
            </p>
            <h2 className="mt-5 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              Not sure what to buy? <span className="text-primary">Describe it.</span>
            </h2>
            <p className="mt-4 max-w-md text-white/70">
              Tell us what you&apos;re building and your budget. Gemini reads our live catalog and picks the products that
              fit, with a reason for each.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
            className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10"
          >
            <label htmlFor="ai-query" className="sr-only">
              What do you need?
            </label>
            <textarea
              id="ai-query"
              value={query}
              onChange={(e) => setQuery(e.target.value.slice(0, MAX_LENGTH))}
              onKeyDown={(e) => {
                // enter sends, shift+enter adds a new line
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submit();
                }
              }}
              rows={3}
              placeholder="e.g. A clean Figma dashboard kit for my SaaS, under $40"
              className="w-full resize-none bg-transparent text-base text-white outline-none placeholder:text-white/40"
            />
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-xs text-white/40">
                {query.length}/{MAX_LENGTH}
              </span>
              <Button type="submit" disabled={query.trim().length < 3 || mutation.isPending}>
                {mutation.isPending ? <Loader2 className="animate-spin" /> : <Sparkles />}
                {mutation.isPending ? "Thinking…" : "Find products"}
              </Button>
            </div>
          </form>
        </div>

        <div className="flex flex-wrap gap-2 px-8 pb-8 sm:px-12">
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              disabled={mutation.isPending}
              onClick={() => submit(example)}
              className="rounded-full border border-white/15 px-3.5 py-1.5 text-sm text-white/75 transition hover:border-white/40 hover:text-white disabled:opacity-50"
            >
              {example}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {mutation.isPending && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-10"
            aria-live="polite"
          >
            <p className="text-sm text-muted-foreground">Reading the catalog for “{asked}”…</p>
            <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="h-14 rounded-xl" />
                  <Skeleton className="aspect-[4/5] rounded-2xl" />
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {mutation.isError && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="alert"
            className="mt-10 flex flex-wrap items-center gap-4 rounded-2xl border border-destructive/30 bg-destructive/5 p-5"
          >
            <CircleAlert className="size-5 shrink-0 text-destructive" />
            <p className="flex-1 text-sm text-ink">
              {mutation.error.message || "The assistant couldn't answer right now."}
            </p>
            <Button variant="outline" size="sm" onClick={() => submit(asked)}>
              <RotateCcw /> Try again
            </Button>
          </motion.div>
        )}

        {result && !mutation.isPending && !mutation.isError && (
          <motion.div
            key={asked}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-10"
            aria-live="polite"
          >
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
                  result.source === "ai" ? "bg-teal/15 text-teal" : "bg-muted text-muted-foreground"
                )}
              >
                {result.source === "ai" ? <Sparkles className="size-3" /> : null}
                {result.source === "ai" ? "Picked by Gemini" : "Keyword matches"}
              </span>
              <p className="text-sm text-ink">{result.summary}</p>
              <Link
                href={`/explore?search=${encodeURIComponent(asked)}`}
                className="ml-auto inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                Search the full catalog <ArrowRight className="size-3.5" />
              </Link>
            </div>

            {result.products.length > 0 && (
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {result.products.map((product, i) => (
                  <motion.div
                    key={product._id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08, duration: 0.35 }}
                    className="flex flex-col gap-3"
                  >
                    <p className="relative rounded-xl bg-card px-4 py-3 text-sm leading-snug text-ink ring-1 ring-border">
                      {product.reason}
                      <span className="absolute -bottom-1.5 left-6 size-3 rotate-45 bg-card ring-1 ring-border [clip-path:polygon(100%_0,100%_100%,0_100%)]" />
                    </p>
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}