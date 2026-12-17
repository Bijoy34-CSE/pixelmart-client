import type { Metadata } from "next";
import SearchBar from "@/components/shared/SearchBar";
import ExploreView from "@/components/explore/ExploreView";
import { apiFetch, ApiError } from "@/lib/api";
import type { Category, PageMeta, ProductCardData } from "@/types/product";

export const metadata: Metadata = { title: "Explore products" };

const ALLOWED_PARAMS = ["search", "category", "minPrice", "maxPrice", "rating", "fileType", "sort", "page"];

type ExplorePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const raw = await searchParams;

  // only pass through params the api understands
  const params: Record<string, string> = {};
  for (const key of ALLOWED_PARAMS) {
    const value = raw[key];
    if (typeof value === "string" && value.trim()) params[key] = value.trim();
  }

  const query = new URLSearchParams({ ...params, limit: "12" });

  let products: ProductCardData[] = [];
  let meta: PageMeta = { page: 1, limit: 12, total: 0, totalPages: 0 };

  try {
    const res = await apiFetch<ProductCardData[]>(`/products?${query}`, { cache: "no-store" });
    products = res.data;
    if (res.meta) meta = res.meta;
  } catch (error) {
    // a hand-edited url with bad values (e.g. minPrice=abc) just shows the empty state
    if (!(error instanceof ApiError && error.status === 400)) throw error;
  }

  const categoriesRes = await apiFetch<Category[]>("/categories", { cache: "no-store" });

  return (
    <>
      <section className="border-b bg-sand/60">
        <div className="page-container py-12">
          <p className="text-sm font-medium uppercase tracking-widest text-primary">Marketplace</p>
          <h1 className="mt-2 text-4xl font-bold sm:text-5xl">Explore digital products</h1>
          <p className="mt-3 max-w-xl text-muted-foreground">
            Templates, kits, code and creative assets from independent creators, each one reviewed
            before it goes live.
          </p>
          <SearchBar className="mt-8 max-w-2xl" defaultValue={params.search} baseParams={params} />
        </div>
      </section>

      <ExploreView
        products={products}
        meta={meta}
        categories={categoriesRes.data}
        params={params}
      />
    </>
  );
}