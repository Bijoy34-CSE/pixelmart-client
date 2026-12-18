export type Coupon = {
  code: string;
  type: "percent" | "fixed";
  value: number;
  minSubtotal?: number;
  maxUses?: number | null;
  usedCount?: number;
  expiresAt?: string | null;
  active?: boolean;
  createdAt?: string;
};