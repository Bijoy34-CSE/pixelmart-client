import ProductCard from "@/components/product/ProductCard";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";
import { cn } from "@/lib/utils";
import type { ProductCardData } from "@/types/product";

type ProductSectionProps = {
  eyebrow: string;
  title: string;
  description: string;
  products: ProductCardData[];
  href: string;
  columns?: 3 | 4;
  className?: string;
};

export default function ProductSection({
  eyebrow,
  title,
  description,
  products,
  href,
  columns = 3,
  className,
}: ProductSectionProps) {
  if (products.length === 0) return null;

  return (
    <section className={cn("py-20", className)}>
      <div className="page-container">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          action={{ href, label: "View all" }}
        />
        <div
          className={cn(
            "mt-10 grid gap-6 sm:grid-cols-2",
            columns === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"
          )}
        >
          {products.map((product, i) => (
            <Reveal key={product._id} delay={(i % columns) * 0.06}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}