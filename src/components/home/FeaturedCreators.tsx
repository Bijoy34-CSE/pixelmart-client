import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";
import type { FeaturedSeller } from "@/types/home";

export default function FeaturedCreators({ sellers }: { sellers: FeaturedSeller[] }) {
  if (sellers.length === 0) return null;

  return (
    <section className="page-container py-20">
      <SectionHeading
        eyebrow="Featured creators"
        title="Meet the people behind the products"
      />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {sellers.map((seller, i) => (
          <Reveal key={seller._id} delay={i * 0.06}>
            <Link
              href={`/sellers/${seller._id}`}
              className="group flex h-full flex-col items-center rounded-3xl border bg-card p-7 text-center transition-colors hover:border-primary"
            >
              <Avatar className="size-20 border-4 border-secondary">
                <AvatarImage src={seller.image ?? undefined} alt={seller.name} />
                <AvatarFallback className="bg-primary/10 text-xl font-semibold text-primary">
                  {seller.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <h3 className="mt-4 text-lg font-semibold group-hover:text-primary">{seller.name}</h3>
              {seller.storeName && <p className="text-sm text-muted-foreground">{seller.storeName}</p>}
              <p className="mt-4 rounded-full bg-muted px-3 py-1 text-xs font-medium">
                {seller.productCount} published {seller.productCount === 1 ? "product" : "products"}
              </p>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}