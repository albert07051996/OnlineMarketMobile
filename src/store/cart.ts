import { create } from "zustand";
import { cartApi } from "@/api/endpoints";
import type { Cart } from "@/types";

interface CartState {
  cart: Cart | null;
  loading: boolean;
  load: () => Promise<void>;
  add: (productId: string, quantity: number) => Promise<void>;
  update: (itemId: string, quantity: number) => Promise<void>;
  remove: (itemId: string) => Promise<void>;
  clear: () => Promise<void>;
}

export const useCart = create<CartState>((set) => ({
  cart: null,
  loading: false,

  load: async () => {
    set({ loading: true });
    try {
      const cart = await cartApi.get();
      set({ cart });
    } finally {
      set({ loading: false });
    }
  },

  add: async (productId, quantity) => {
    const cart = await cartApi.add(productId, quantity);
    set({ cart });
  },

  update: async (itemId, quantity) => {
    const cart = await cartApi.update(itemId, quantity);
    set({ cart });
  },

  remove: async (itemId) => {
    const cart = await cartApi.remove(itemId);
    set({ cart });
  },

  clear: async () => {
    await cartApi.clear();
    set({ cart: { items: [], subtotal: 0, itemCount: 0 } });
  },
}));
