export type ReviewUser = { _id: string; name: string; image?: string | null };

export type ProductReview = {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
  buyer: ReviewUser;
};

export type ReviewBreakdown = { stars: number; count: number }[];

export type ProductReviewsResponse = {
  items: ProductReview[];
  breakdown: ReviewBreakdown;
};

export type OwnReview = {
  _id: string;
  rating: number;
  comment: string;
  status: "published" | "removed";
  moderationReason?: string;
  createdAt: string;
};

export type ReviewEligibility = {
  canReview: boolean;
  hasPurchased: boolean;
  review: OwnReview | null;
};

export type MyReview = OwnReview & {
  product: { _id: string; name: string; slug: string; thumbnail: string } | null;
};

export type SellerReview = {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  buyer: ReviewUser;
  product: { _id: string; name: string; slug: string; thumbnail: string };
};