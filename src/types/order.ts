export type OrderItem = {
  product: string;
  seller?: string;
  name: string;
  thumbnail: string;
  unitPrice: number;
  price: number;
};

export type OrderPreview = {
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
};

export type PaidOrder = OrderPreview & {
  _id: string;
  orderNumber: string;
  paymentStatus: "unpaid" | "paid" | "failed";
  orderStatus: "pending" | "completed" | "cancelled" | "failed";
  paidAt?: string;
  createdAt: string;
};
export type OrderListItem = {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  total: number;
  paymentStatus: "unpaid" | "paid" | "failed";
  orderStatus: "pending" | "completed" | "cancelled" | "failed";
  createdAt: string;
  paidAt?: string;
};

export type OrderDetail = OrderListItem & {
  subtotal: number;
  discount: number;
  payment: {
    transactionId: string;
    gateway: string;
    amount: number;
    currency: string;
    status: string;
    validatedAt: string;
    gatewayDetails?: { paymentMethod?: string; cardBrand?: string };
  } | null;
};

export type BuyerStats = {
  totalPurchases: number;
  totalSpent: number;
  downloadableProducts: number;
  totalReviews: number;
  recentPurchases: { _id: string; orderNumber: string; items: { name: string }[]; total: number; paidAt: string }[];
  recentDownloads: { product: string; name: string; thumbnail: string; lastDownloadedAt: string }[];
};
export type LibraryItem = {
  productId: string;
  name: string;
  thumbnail: string;
  slug?: string;
  fileType?: string;
  fileSize?: number;
  purchasedAt: string;
  lastDownloadedAt?: string;
  updateCount: number;
  latestUpdate?: { note: string; createdAt: string };
};