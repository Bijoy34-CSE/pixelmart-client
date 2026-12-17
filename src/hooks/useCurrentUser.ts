"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { signOut, useSession } from "@/lib/auth-client";
import type { SessionUser, UserRole } from "@/types/user";
import { clearTokenCache } from "@/lib/api";
import { useCart } from "@/store/cart";
type CurrentUser = {
  user: SessionUser | null;
  isLoading: boolean;
  logout: () => Promise<void>;
};

export function useCurrentUser(): CurrentUser {
  const router = useRouter();
  const { data, isPending } = useSession();

  const user: SessionUser | null = data?.user
    ? {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        image: data.user.image,
        role: (data.user.role as UserRole) ?? "buyer",
      }
    : null;

  const logout = async () => {
    await signOut();
    clearTokenCache();
    useCart.getState().clear();
    toast.success("You've been logged out");
    router.replace("/");
    router.refresh();
  };

  return { user, isLoading: isPending, logout };
}