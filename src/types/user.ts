export type UserRole = "admin" | "seller" | "buyer";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
};