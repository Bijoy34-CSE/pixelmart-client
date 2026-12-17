import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  thumbnail: string;
  price: number;
  finalPrice: number; // display only; checkout re-reads prices from the database
  sellerName: string;
};

type CartState = {
  items: CartItem[];
  add: (item: CartItem) => boolean;
  remove: (productId: string) => void;
  clear: () => void;
};

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      // digital goods, so one copy per product is all anyone needs
      add: (item) => {
        if (get().items.some((i) => i.productId === item.productId)) return false;
        set({ items: [...get().items, item] });
        return true;
      },
      remove: (productId) => set({ items: get().items.filter((i) => i.productId !== productId) }),
      clear: () => set({ items: [] }),
    }),
    { name: "pixelmart-cart" }
  )
);