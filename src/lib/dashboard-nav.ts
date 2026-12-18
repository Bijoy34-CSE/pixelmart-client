import {
  BadgeDollarSign,
  ClipboardList,
  CreditCard,
  FolderKanban,
  Heart,
  LayoutDashboard,
  MessageSquareText,
  PackagePlus,
  Receipt,
  ShoppingBag,
  Store,
  UserRound,
  Users,
  TicketPercent,
  BadgeCheck,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@/types/user";

export type NavItem = { href: string; label: string; icon: LucideIcon };

export const dashboardNav: Record<UserRole, NavItem[]> = {
    buyer: [
    { href: "/dashboard/buyer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/buyer/purchases", label: "My Purchases", icon: ShoppingBag },
    { href: "/dashboard/buyer/wishlist", label: "Wishlist", icon: Heart },
    { href: "/dashboard/buyer/reviews", label: "My Reviews", icon: MessageSquareText },
    { href: "/dashboard/buyer/profile", label: "Profile", icon: UserRound },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/seller/products/add", label: "Add Product", icon: PackagePlus },
    { href: "/dashboard/seller/products", label: "My Products", icon: FolderKanban },
    { href: "/dashboard/seller/sales", label: "Sales", icon: Receipt },
    { href: "/dashboard/seller/earnings", label: "Earnings", icon: BadgeDollarSign },
    { href: "/dashboard/seller/coupons", label: "Coupons", icon: TicketPercent },
    { href: "/dashboard/seller/reviews", label: "Reviews", icon: MessageSquareText },
    { href: "/dashboard/seller/profile", label: "Profile", icon: UserRound },
  ],
    admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "Users", icon: Users },
    { href: "/dashboard/admin/seller-applications", label: "Seller Applications", icon: Store },
    { href: "/dashboard/admin/verifications", label: "Verifications", icon: BadgeCheck },
    { href: "/dashboard/admin/products", label: "Products", icon: FolderKanban },
    { href: "/dashboard/admin/orders", label: "Orders", icon: ClipboardList },
    { href: "/dashboard/admin/payments", label: "Payments", icon: CreditCard },
    { href: "/dashboard/admin/reviews", label: "Reviews", icon: MessageSquareText },
    { href: "/dashboard/admin/profile", label: "Profile", icon: UserRound },
  ],
};