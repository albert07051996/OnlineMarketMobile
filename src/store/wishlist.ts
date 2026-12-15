import { create } from "zustand";
import { wishlistApi } from "@/api/endpoints";
import type { WishlistItem } from "@/types";

interface WishlistState {
  items: WishlistItem[];
  idSet: Set<string>;
  loading: boolean;
  loaded: boolean;
  load: () => Promise<void>;
  loadIds: () => Promise<void>;
  toggle: (productId: string) => Promise<void>;
  has: (productId: string) => boolean;
  clear: () => Promise<void>;
  reset: () => void;
}

export const useWishlist = create<WishlistState>((set, get) => ({
  items: [],
  idSet: new Set<string>(),
  loading: false,
  loaded: false,

  load: async () => {
    set({ loading: true });
    try {
      const items = await wishlistApi.list();
      set({
        items,
        idSet: new Set(items.map((i) => i.productId)),
        loaded: true,
      });
    } finally {
      set({ loading: false });
    }
  },

  loadIds: async () => {
    try {
      const ids = await wishlistApi.ids();
      set({ idSet: new Set(ids) });
    } catch {
      /* unauthenticated or offline */
    }
  },

  toggle: async (productId) => {
    const state = get();
    const next = new Set(state.idSet);
    if (next.has(productId)) {
      next.delete(productId);
      set({
        idSet: next,
        items: state.items.filter((i) => i.productId !== productId),
      });
      try {
        await wishlistApi.remove(productId);
      } catch {
        next.add(productId);
        set({ idSet: next });
      }
    } else {
      next.add(productId);
      set({ idSet: next });
      try {
        const item = await wishlistApi.add(productId);
        set({ items: [item, ...get().items.filter((i) => i.productId !== productId)] });
      } catch {
        next.delete(productId);
        set({ idSet: next });
      }
    }
  },

  has: (productId) => get().idSet.has(productId),

  clear: async () => {
    await wishlistApi.clear();
    set({ items: [], idSet: new Set() });
  },

  reset: () => set({ items: [], idSet: new Set(), loaded: false }),
}));
