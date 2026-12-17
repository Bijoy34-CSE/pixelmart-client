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