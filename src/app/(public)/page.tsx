import Hero from "@/components/home/Hero";
import CategoryStrip from "@/components/home/CategoryStrip";
import ProductSection from "@/components/home/ProductSection";
import HowItWorks from "@/components/home/HowItWorks";
import WhyChoose from "@/components/home/WhyChoose";
import FeaturedCreators from "@/components/home/FeaturedCreators";
import ReviewsSection from "@/components/home/ReviewsSection";
import SellerCta from "@/components/home/SellerCta";
import { apiFetch } from "@/lib/api";
import AiAssistant from "@/components/home/AiAssistant";
import type { Category, ProductCardData } from "@/types/product";
import type { FeaturedSeller, PublicReview } from "@/types/home";

// one failing section shouldn't take down the whole home page
async function load<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await apiFetch<T>(path, { cache: "no-store" });
    return res.data;
  } catch {
    return fallback;
  }
}

export default async function HomePage() {
  const [featured, trending, categories, sellers, reviews] = await Promise.all([
    load<ProductCardData[]>("/products/featured", []),
    load<ProductCardData[]>("/products/trending", []),
    load<Category[]>("/categories", []),
    load<FeaturedSeller[]>("/users/sellers/featured", []),
    load<PublicReview[]>("/reviews/latest", []),
  ]);

  return (
    <>
      <Hero />
      <CategoryStrip categories={categories} />
      <ProductSection
        eyebrow="Featured"
        title="Hand-picked for this week"
        description="Highly rated assets our team keeps coming back to."
        products={featured}
        href="/explore"
        className="bg-sand/60"
      />
      <ProductSection
        eyebrow="Trending"
        title="Best sellers right now"
        description="The products buyers are downloading most."
        products={trending}
        href="/explore?sort=popular"
        columns={4}
      />
      <HowItWorks />
      <WhyChoose />
      <FeaturedCreators sellers={sellers} />
      <ReviewsSection reviews={reviews} />
      <SellerCta />
      <AiAssistant />
    </>
  );
}