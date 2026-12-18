export type Role = "buyer" | "seller" | "admin";

export type AdminUser = {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
  status: "active" | "blocked";
  createdAt?: string;
};

export type SellerApplicationRow = AdminUser & {
  sellerApplication: {
    storeName: string;
    storeDescription: string;
    portfolioUrl?: string;
    specialties: string[];
    status: "pending" | "approved" | "rejected";
    rejectionReason?: string;
    submittedAt: string;
    reviewedAt?: string;
  };
};

export type ProductStatus = "pending" | "approved" | "rejected" | "archived";

export type AdminProductRow = {
  _id: string;
  name: string;
  slug: string;
  thumbnail: string;
  price: number;
  finalPrice: number;
  status: ProductStatus;
  rejectionReason?: string;
  totalSales: number;
  seller: { _id: string; name: string; email: string; image?: string | null } | null;
  category: { _id: string; name: string } | null;
  createdAt: string;
};

export type AdminProductDetail = AdminProductRow & {
  shortDescription: string;
  description: string;
  previewImages: string[];
  fileType: string;
  fileSize: number;
  discountPrice?: number | null;
  tags: string[];
  averageRating: number;
  reviewCount: number;
  updates?: { note: string; createdAt: string }[];
};