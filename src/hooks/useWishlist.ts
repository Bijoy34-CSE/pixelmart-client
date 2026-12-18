"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

type ToggleVars = { productId: string; saved: boolean };

export function useWishlist() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session, isPending: sessionLoading } = authClient.useSession();

  const userId = session?.user.id;
  const role = (session?.user as { role?: string } | undefined)?.role;
  const isBuyer = role === "buyer";
  const idsKey = ["wishlist-ids", userId];

  const { data: ids = [] } = useQuery({
    queryKey: idsKey,
    queryFn: () => apiFetch<string[]>("/wishlist/ids", { auth: true }).then((res) => res.data),
    enabled: isBuyer,
    staleTime: 60_000,
  });

  const mutation = useMutation({
    mutationFn: ({ productId, saved }: ToggleVars) =>
      apiFetch<string[]>(`/wishlist/${productId}`, { method: saved ? "DELETE" : "POST", auth: true }).then(
        (res) => res.data
      ),
    // flip the heart right away; roll back if the server says no
    onMutate: async ({ productId, saved }) => {
      await queryClient.cancelQueries({ queryKey: idsKey });
      const previous = queryClient.getQueryData<string[]>(idsKey) ?? [];
      queryClient.setQueryData<string[]>(
        idsKey,
        saved ? previous.filter((id) => id !== productId) : [...previous, productId]
      );
      return { previous };
    },
    onError: (error, _vars, context) => {
      if (context) queryClient.setQueryData(idsKey, context.previous);
      toast.error(error.message);
    },
    onSuccess: (serverIds, { saved }) => {
      queryClient.setQueryData(idsKey, serverIds);
      queryClient.invalidateQueries({ queryKey: ["wishlist", userId] });
      if (saved) toast.success("Removed from your wishlist");
      else
        toast.success("Saved to your wishlist", {
          action: { label: "View", onClick: () => router.push("/dashboard/buyer/wishlist") },
        });
    },
  });

  return {
    ids,
    userId,
    role,
    isBuyer,
    isGuest: !sessionLoading && !session,
    sessionLoading,
    isSaved: (productId: string) => ids.includes(productId),
    toggle: (productId: string) => mutation.mutate({ productId, saved: ids.includes(productId) }),
  };
}