export type Category = {
  _id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  isActive: boolean;
  productCount?: number;
};

export type ProductCardData = {
  _id: string;
  name: string;
  slug: string;
  thumbnail: string;
  price: number;
  discountPrice?: number;
  finalPrice: number;
  fileType: string;
  averageRating: number;
  reviewCount: number;
  totalSales: number;
  category: { _id: string; name: string; slug: string };
  seller: { _id: string; name: string; image?: string | null };
  createdAt: string;
};

export type PageMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};
export type ProductDetail = Omit<ProductCardData, "seller"> & {
  shortDescription: string;
  description: string;
  previewImages: string[];
  tags: string[];
  fileSize: number;
  updatedAt: string;
  seller: { _id: string; name: string; image?: string | null; bio?: string; createdAt?: string };
};