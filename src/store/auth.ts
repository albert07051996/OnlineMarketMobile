import { create } from "zustand";
import { authApi } from "@/api/endpoints";
import { tokenStorage } from "@/api/client";
import { useWishlist } from "@/store/wishlist";
import { unregisterPushAsync } from "@/lib/push";
import type { User } from "@/types";

interface AuthState {
  user: User | null;
  loading: boolean;
  initialized: boolean;
  init: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phoneNumber?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  loading: false,
  initialized: false,

  init: async () => {
    const access = await tokenStorage.getAccess();
    set({ initialized: true, user: access ? ({} as User) : null });
    if (access) {
      useWishlist.getState().loadIds();
    }
  },

  login: async (email, password) => {
    set({ loading: true });
    try {
      const user = await authApi.login(email, password);
      await tokenStorage.save(user.accessToken, user.refreshToken);
      set({ user });
      useWishlist.getState().loadIds();
    } finally {
      set({ loading: false });
    }
  },

  register: async (data) => {
    set({ loading: true });
    try {
      const user = await authApi.register(data);
      await tokenStorage.save(user.accessToken, user.refreshToken);
      set({ user });
      useWishlist.getState().loadIds();
    } finally {
      set({ loading: false });
    }
  },

  logout: async () => {
    try {
      await unregisterPushAsync();
    } catch {
      /* ignore */
    }
    try {
      await authApi.logout();
    } catch {
      /* ignore */
    }
    await tokenStorage.clear();
    set({ user: null });
    useWishlist.getState().reset();
  },
}));
