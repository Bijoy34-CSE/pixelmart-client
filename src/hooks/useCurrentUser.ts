import type { SessionUser } from "@/types/user";

type CurrentUser = {
  user: SessionUser | null;
  isLoading: boolean;
  logout: () => Promise<void>;
};

// placeholder, gets replaced with the Better Auth session once auth is wired in
export function useCurrentUser(): CurrentUser {
  return { user: null, isLoading: false, logout: async () => {} };
}