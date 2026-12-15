import api from "./client";
import type {
  Address,
  Cart,
  Category,
  Order,
  PagedResult,
  ProductDetail,
  ProductListItem,
  ProductReviewSummary,
  Review,
  User,
  UserProfile,
  WishlistItem,
} from "@/types";

export const authApi = {
  register: (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phoneNumber?: string;
  }) => api.post<User>("/auth/register", data).then((r) => r.data),

  login: (email: string, password: string) =>
    api.post<User>("/auth/login", { email, password }).then((r) => r.data),

  logout: () => api.post("/auth/logout").then((r) => r.data),
};

export const productsApi = {
  list: (params?: {
    search?: string;
    categoryId?: string;
    minPrice?: number;
    maxPrice?: number;
    isFeatured?: boolean;
    sortBy?: string;
    page?: number;
    pageSize?: number;
  }) =>
    api
      .get<PagedResult<ProductListItem>>("/products", { params })
      .then((r) => r.data),

  get: (id: string) =>
    api.get<ProductDetail>(`/products/${id}`).then((r) => r.data),

  getBySlug: (slug: string) =>
    api.get<ProductDetail>(`/products/slug/${slug}`).then((r) => r.data),
};

export const categoriesApi = {
  list: () => api.get<Category[]>("/categories").then((r) => r.data),
  tree: () => api.get("/categories/tree").then((r) => r.data),
};

export const cartApi = {
  get: () => api.get<Cart>("/cart").then((r) => r.data),
  add: (productId: string, quantity: number) =>
    api.post<Cart>("/cart/items", { productId, quantity }).then((r) => r.data),
  update: (itemId: string, quantity: number) =>
    api
      .put<Cart>(`/cart/items/${itemId}`, { quantity })
      .then((r) => r.data),
  remove: (itemId: string) =>
    api.delete<Cart>(`/cart/items/${itemId}`).then((r) => r.data),
  clear: () => api.delete("/cart").then((r) => r.data),
};

export const ordersApi = {
  checkout: (addressId: string, notes?: string) =>
    api.post<Order>("/orders/checkout", { addressId, notes }).then((r) => r.data),

  mine: (page = 1, pageSize = 20) =>
    api
      .get<PagedResult<Order>>("/orders/mine", { params: { page, pageSize } })
      .then((r) => r.data),

  get: (id: string) =>
    api.get<Order>(`/orders/${id}`).then((r) => r.data),

  cancel: (id: string) =>
    api.post(`/orders/${id}/cancel`).then((r) => r.data),
};

export const reviewsApi = {
  list: (productId: string, page = 1, pageSize = 20) =>
    api
      .get<PagedResult<Review>>(`/products/${productId}/reviews`, {
        params: { page, pageSize },
      })
      .then((r) => r.data),

  summary: (productId: string) =>
    api
      .get<ProductReviewSummary>(`/products/${productId}/reviews/summary`)
      .then((r) => r.data),

  mine: (productId: string) =>
    api
      .get<Review>(`/products/${productId}/reviews/mine`)
      .then((r) => r.data),

  create: (productId: string, rating: number, comment: string | null) =>
    api
      .post<Review>(`/products/${productId}/reviews`, { rating, comment })
      .then((r) => r.data),

  update: (reviewId: string, rating: number, comment: string | null) =>
    api
      .put<Review>(`/reviews/${reviewId}`, { rating, comment })
      .then((r) => r.data),

  remove: (reviewId: string) =>
    api.delete(`/reviews/${reviewId}`).then((r) => r.data),
};

export const wishlistApi = {
  list: () => api.get<WishlistItem[]>("/wishlist").then((r) => r.data),
  ids: () => api.get<string[]>("/wishlist/ids").then((r) => r.data),
  add: (productId: string) =>
    api.post<WishlistItem>(`/wishlist/${productId}`).then((r) => r.data),
  remove: (productId: string) =>
    api.delete(`/wishlist/${productId}`).then((r) => r.data),
  clear: () => api.delete("/wishlist").then((r) => r.data),
};

export const notificationsApi = {
  registerDevice: (token: string, platform: "ios" | "android" | "web") =>
    api
      .post("/notifications/register", { token, platform })
      .then((r) => r.data),
  unregisterDevice: (token: string) =>
    api
      .post("/notifications/unregister", { token })
      .then((r) => r.data),
};

export const usersApi = {
  me: () => api.get<UserProfile>("/users/me").then((r) => r.data),
  updateProfile: (data: {
    firstName: string;
    lastName: string;
    phoneNumber?: string | null;
  }) => api.put<UserProfile>("/users/me", data).then((r) => r.data),
  addresses: () =>
    api.get<Address[]>("/users/me/addresses").then((r) => r.data),
  addAddress: (data: Omit<Address, "id">) =>
    api.post<Address>("/users/me/addresses", data).then((r) => r.data),
  deleteAddress: (id: string) =>
    api.delete(`/users/me/addresses/${id}`).then((r) => r.data),
};
