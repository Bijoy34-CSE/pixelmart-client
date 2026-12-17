export type ProductStatus = "pending" | "approved" | "rejected" | "archived";

export type UploadedFile = {
  key: string;
  originalName: string;
  mimeType?: string;
};

export type SellerProductRow = {
  _id: string;
  name: string;
  slug: string;
  thumbnail: string;
  price: number;
  discountPrice?: number;
  finalPrice: number;
  status: ProductStatus;
  rejectionReason?: string;
  totalSales: number;
  averageRating: number;
  reviewCount: number;
  category: { _id: string; name: string; slug: string };
  createdAt: string;
};

export type SellerProductDetail = SellerProductRow & {
  shortDescription: string;
  description: string;
  previewImages: string[];
  file: UploadedFile;
  fileType: string;
  fileSize: number;
  tags: string[];
};