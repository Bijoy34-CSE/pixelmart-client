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

// seeded demo sellers only carry a status and store name, so the rest is optional
export type SellerApplicationRow = AdminUser & {
  sellerApplication: {
    storeName: string;
    storeDescription?: string;
    portfolioUrl?: string;
    specialties?: string[];
    status: "pending" | "approved" | "rejected";
    rejectionReason?: string;
    submittedAt?: string;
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

export type OrderStatus = "pending" | "completed" | "cancelled" | "failed";

type PersonRef = { _id: string; name: string; email: string; image?: string | null } | null;

export type AdminOrderRow = {
  _id: string;
  orderNumber: string;
  buyer: PersonRef;
  items: { name: string; price: number }[];
  total: number;
  orderStatus: OrderStatus;
  paymentStatus: "unpaid" | "paid" | "failed";
  createdAt: string;
  paidAt?: string;
};

export type AdminPayment = {
  _id: string;
  transactionId: string;
  gateway: string;
  amount: number;
  currency: string;
  status: "succeeded" | "failed";
  validatedAt?: string;
  createdAt?: string;
  gatewayDetails?: { sessionId?: string; paymentStatus?: string; paymentMethod?: string; cardBrand?: string };
};

export type AdminOrderDetail = Omit<AdminOrderRow, "items"> & {
  items: {
    product: string;
    name: string;
    thumbnail: string;
    unitPrice: number;
    price: number;
    lastDownloadedAt?: string;
  }[];
  subtotal: number;
  discount: number;
  currency: string;
  stripeSessionId?: string;
  payment: AdminPayment | null;
};

export type AdminPaymentRow = AdminPayment & {
  order: { _id: string; orderNumber: string } | null;
  buyer: PersonRef;
};

export type AdminReviewRow = {
  _id: string;
  rating: number;
  comment: string;
  status: "published" | "removed";
  moderationReason?: string;
  removedAt?: string;
  createdAt: string;
  buyer: PersonRef;
  product: { _id: string; name: string; slug: string; thumbnail: string } | null;
};