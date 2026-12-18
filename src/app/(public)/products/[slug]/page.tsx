import type { Metadata } from "next";
import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ProductGallery from "@/components/product/ProductGallery";
import PurchaseCard from "@/components/product/PurchaseCard";
import ProductDescription from "@/components/product/ProductDescription";
import ProductCard from "@/components/product/ProductCard";
import RatingBadge from "@/components/shared/RatingBadge";
import { apiFetch, ApiError } from "@/lib/api";
import { formatDate, formatFileSize } from "@/lib/format";
import type { ProductCardData, ProductDetail } from "@/types/product";
import ProductReviews from "@/components/reviews/ProductReviews";
import VerifiedBadge from "@/components/shared/VerifiedBadge";
import { isVerifiedSeller } from "@/lib/verification";
type PageProps = { params: Promise<{ slug: string }> };

// cache() lets generateMetadata and the page share one request
const getProduct = cache(async (slug: string) => {
  try {
    const res = await apiFetch<ProductDetail>(`/products/${slug}`, { cache: "no-store" });
    return res.data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  return product
    ? { title: product.name, description: product.shortDescription }
    : { title: "Product not found" };
}

export default async function ProductDetailsPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const related = await apiFetch<ProductCardData[]>(`/products/${slug}/related`, { cache: "no-store" })
    .then((res) => res.data)
    .catch(() => []);

  const details = [
    { label: "File type", value: product.fileType },
    { label: "File size", value: formatFileSize(product.fileSize) },
    { label: "Category", value: product.category.name },
    { label: "Last updated", value: formatDate(product.updatedAt) },
    { label: "Sales", value: product.totalSales.toString() },
  ];

  return (
    <div className="page-container py-10">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/explore" className="hover:text-ink">Explore</Link>
        <ChevronRight className="size-4" />
        <Link href={`/explore?category=${product.category.slug}`} className="hover:text-ink">
          {product.category.name}
        </Link>
        <ChevronRight className="size-4" />
        <span className="truncate text-ink">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <ProductGallery images={[product.thumbnail, ...product.previewImages]} name={product.name} />

        <div>
          <Link
            href={`/explore?category=${product.category.slug}`}
            className="text-sm font-medium text-teal hover:underline"
          >
            {product.category.name}
          </Link>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{product.name}</h1>
          <p className="mt-3 text-muted-foreground">{product.shortDescription}</p>

          <div className="mt-4 flex items-center gap-4 text-sm">
            <a href="#reviews">
              <RatingBadge value={product.averageRating} count={product.reviewCount} />
            </a>
            <span className="text-muted-foreground">{product.totalSales} sales</span>
          </div>

          <div className="mt-6">
            <PurchaseCard product={product} />
          </div>

          <div className="mt-6 flex items-center gap-3 rounded-2xl border bg-card p-4">
            <Avatar className="size-11">
              <AvatarImage src={product.seller.image ?? undefined} alt={product.seller.name} />
              <AvatarFallback>{product.seller.name.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">Created by</p>
              <p className="flex items-center gap-1.5 font-medium">
                <span className="truncate">{product.seller.name}</span>
                {isVerifiedSeller(product.seller) && <VerifiedBadge />}
              </p>
            </div>
            <Link
              href={`/sellers/${product.seller._id}`}
              className="text-sm font-medium text-primary hover:underline"
            >
              View profile
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-16 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <h2 className="text-2xl font-bold">About this product</h2>
          <div className="mt-4">
            <ProductDescription text={product.description} />
          </div>

          <div className="mt-12">
            <ProductReviews
              productId={product._id}
              productSlug={product.slug}
              productName={product.name}
              averageRating={product.averageRating}
              reviewCount={product.reviewCount}
            />
          </div>
        </section>

        <aside className="h-fit rounded-3xl border bg-card p-6">
          <h2 className="text-lg font-semibold">Details</h2>
          <dl className="mt-4 divide-y text-sm">
            {details.map((item) => (
              <div key={item.label} className="flex justify-between gap-4 py-3">
                <dt className="text-muted-foreground">{item.label}</dt>
                <dd className="font-medium text-ink">{item.value}</dd>
              </div>
            ))}
          </dl>
          {product.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/explore?search=${encodeURIComponent(tag)}`}
                  className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="text-2xl font-bold">You might also like</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}