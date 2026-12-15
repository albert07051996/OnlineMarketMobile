export type UserRole = "Customer" | "Seller" | "Admin";

export interface User {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  accessToken: string;
  refreshToken: string;
  accessExpiresAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string | null;
  avatarUrl: string | null;
  role: UserRole;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  parentId: string | null;
  productCount: number;
}

export interface ProductImage {
  id: string;
  url: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface ProductListItem {
  id: string;
  name: string;
  slug: string;
  price: number;
  discountPrice: number | null;
  stock: number;
  rating: number;
  reviewCount: number;
  primaryImageUrl: string | null;
  categoryId: string;
  categoryName: string;
}

export interface ProductDetail extends ProductListItem {
  description: string;
  sku: string | null;
  isFeatured: boolean;
  isActive: boolean;
  sellerId: string;
  sellerName: string;
  images: ProductImage[];
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  productImageUrl: string | null;
  unitPrice: number;
  discountPrice: number | null;
  quantity: number;
  stock: number;
  lineTotal: number;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  itemCount: number;
}

export interface Address {
  id: string;
  fullName: string;
  phoneNumber: string;
  country: string;
  city: string;
  district: string | null;
  neighborhood: string | null;
  street: string;
  building: string | null;
  apartment: string | null;
  postalCode: string | null;
  latitude: number | null;
  longitude: number | null;
  isDefault: boolean;
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productImageUrl: string | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export interface ProductReviewSummary {
  averageRating: number;
  reviewCount: number;
  distribution: Record<string, number>;
}

export interface WishlistItem {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  price: number;
  discountPrice: number | null;
  stock: number;
  rating: number;
  primaryImageUrl: string | null;
  addedAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: string;
  subtotal: number;
  shippingFee: number;
  tax: number;
  total: number;
  trackingNumber: string | null;
  createdAt: string;
  shippedAt: string | null;
  deliveredAt: string | null;
  shippingAddress: {
    fullName: string;
    phoneNumber: string;
    country: string;
    city: string;
    district: string | null;
    neighborhood: string | null;
    street: string;
    building: string | null;
    apartment: string | null;
    postalCode: string | null;
    latitude: number | null;
    longitude: number | null;
  };
  items: OrderItem[];
}
