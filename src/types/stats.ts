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
export type AdminStats = {
  users: { total: number; admins: number; sellers: number; buyers: number };
  products: { total: number; approved: number; pending: number };
  pendingApprovals: { products: number; sellers: number };
  orders: { total: number; paid: number };
  grossRevenue: number;
  platformEarnings: number;
  monthlySales: { month: string; orders: number; revenue: number }[];
  registrations: { month: string; users: number }[];
  categories: { name: string; count: number }[];
};