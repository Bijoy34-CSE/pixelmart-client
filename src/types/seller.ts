import type { ProductCardData } from "./product";

export type SellerApplication = {
  storeName: string;
  storeDescription: string;
  portfolioUrl?: string;
  specialties: string[];
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  submittedAt: string;
  reviewedAt?: string;
};

export type MyApplication = {
  role: string;
  application: SellerApplication | null;
};

export type PublicSellerProfile = {
  profile: {
    _id: string;
    name: string;
    image?: string | null;
    bio?: string;
    createdAt?: string;
    sellerApplication?: { storeName?: string; storeDescription?: string; portfolioUrl?: string };
    sellerVerification?: { status?: string };
  };
  stats: { productCount: number; totalSales: number; averageRating: number };
  products: ProductCardData[];
};