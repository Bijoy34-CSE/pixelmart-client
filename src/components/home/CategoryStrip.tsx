import Link from "next/link";
import { Shapes } from "lucide-react";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";
import { categoryIcons } from "@/lib/category-icons";
import type { Category } from "@/types/product";

export default function CategoryStrip({ categories }: { categories: Category[] }) {
  return (
    <section className="page-container py-20">
      <SectionHeading
        eyebrow="Browse by type"
        title="Find the kind of asset you need"
        action={{ href: "/explore", label: "See everything" }}
      />
      <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {categories.map((category, i) => {
          const Icon = categoryIcons[category.icon] ?? Shapes;
          return (
            <Reveal key={category._id} delay={i * 0.04}>
              <Link
                href={`/explore?category=${category.slug}`}
                className="group flex h-full items-center gap-4 rounded-2xl border bg-card p-4 transition-colors hover:border-primary"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-6" />
                </span>
                <span>
                  <span className="block font-semibold leading-tight">{category.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {category.productCount ?? 0} products
                  </span>
                </span>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}