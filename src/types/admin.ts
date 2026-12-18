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