import { create } from "zustand";
import { persist } from "zustand/middleware";

export const MAX_COMPARE = 3;

export type CompareItem = {
  _id: string;
  slug: string;
  name: string;
  thumbnail: string;
  category?: string;
};

type CompareState = {
  items: CompareItem[];
  toggle: (item: CompareItem) => "added" | "removed" | "full";
  remove: (id: string) => void;
  clear: () => void;
};

export const useCompare = create<CompareState>()(
  persist(
    (set, get) => ({
      items: [],
      toggle: (item) => {
        const { items } = get();
        if (items.some((i) => i._id === item._id)) {
          set({ items: items.filter((i) => i._id !== item._id) });
          return "removed";
        }
        if (items.length >= MAX_COMPARE) return "full";
        set({ items: [...items, item] });
        return "added";
      },
      remove: (id) => set({ items: get().items.filter((i) => i._id !== id) }),
      clear: () => set({ items: [] }),
    }),
    { name: "pixelmart-compare", partialize: (state) => ({ items: state.items }) }
  )
);