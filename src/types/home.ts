export type FeaturedSeller = {
  _id: string;
  name: string;
  image?: string | null;
  storeName?: string;
  productCount: number;
  totalSales: number;
};

export type PublicReview = {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  buyer: { name: string; image?: string | null };
  product: { name: string; slug: string };
};