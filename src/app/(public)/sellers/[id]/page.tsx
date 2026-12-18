import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import { BadgeCheck, CalendarDays, ExternalLink } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ProductCard from "@/components/product/ProductCard";
import { apiFetch, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { isVerifiedSeller } from "@/lib/verification";

import type { PublicSellerProfile } from "@/types/seller";

type PageProps = { params: Promise<{ id: string }> };

const getSeller = cache(async (id: string) => {
  try {
    return (await apiFetch<PublicSellerProfile>(`/sellers/${id}/public`, { cache: "no-store" })).data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const seller = await getSeller((await params).id);
  return { title: seller ? `${seller.profile.name}'s store` : "Seller not found" };
}

export default async function SellerProfilePage({ params }: PageProps) {
  const data = await getSeller((await params).id);
  if (!data) notFound();

  const { profile, stats, products } = data;
  const store = profile.sellerApplication;
  const verified = isVerifiedSeller(profile);

  const statItems = [
    { label: "Products", value: stats.productCount.toString() },
    { label: "Sales", value: stats.totalSales.toString() },
    { label: "Avg. rating", value: stats.averageRating ? stats.averageRating.toFixed(1) : "—" },
  ];

  return (
    <>
      <section className="border-b bg-sand/60">
        <div className="page-container flex flex-col gap-8 py-12 md:flex-row md:items-center">
          <Avatar className="size-28 border-4 border-card shadow">
            <AvatarImage src={profile.image ?? undefined} alt={profile.name} />
            <AvatarFallback className="bg-primary/10 text-3xl font-semibold text-primary">
              {profile.name.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl font-bold sm:text-4xl">{store?.storeName ?? profile.name}</h1>
              {verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-teal/15 px-2.5 py-1 text-xs font-semibold text-teal">
                  <BadgeCheck className="size-4" /> Verified seller
                </span>
              )}
            </div>
            <p className="mt-1 text-muted-foreground">by {profile.name}</p>
            {(store?.storeDescription || profile.bio) && (
              <p className="mt-4 max-w-2xl">{profile.bio || store?.storeDescription}</p>
            )}
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
              {profile.createdAt && (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-4" /> Joined {formatDate(profile.createdAt)}
                </span>
              )}
              {store?.portfolioUrl && (
                <a
                  href={store.portfolioUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-primary hover:underline"
                >
                  <ExternalLink className="size-4" /> Portfolio
                </a>
              )}
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-3">
            {statItems.map((item) => (
              <div key={item.label} className="rounded-2xl border bg-card px-5 py-4 text-center">
                <dt className="text-xs text-muted-foreground">{item.label}</dt>
                <dd className="mt-1 font-heading text-2xl font-bold">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="page-container py-12">
        <h2 className="text-2xl font-bold">Products</h2>
        {products.length === 0 ? (
          <p className="mt-4 text-muted-foreground">This seller hasn&apos;t published anything yet.</p>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}