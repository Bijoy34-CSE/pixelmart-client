export type MonthlyPoint = {
  month: string;
  sales: number;
  gross: number;
  earnings: number;
};

export type SellerStats = {
  products: { total: number; approved: number; pending: number; rejected: number; archived: number };
  totalSales: number;
  grossSales: number;
  estimatedEarnings: number;
  averageRating: number;
  monthly: MonthlyPoint[];
  bestSellers: { _id: string; name: string; thumbnail: string; sales: number; revenue: number }[];
};

export type SaleRow = {
  orderId: string;
  orderNumber: string;
  productId: string;
  product: string;
  thumbnail: string;
  purchaseDate: string;
  quantity: number;
  gross: number;
  commission: number;
  net: number;
};

export type SellerEarnings = {
  grossSales: number;
  commission: number;
  netEarnings: number;
  totalSales: number;
  history: { month: string; sales: number; gross: number; commission: number; net: number }[];
};