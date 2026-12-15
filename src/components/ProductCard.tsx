import { Pressable, Text, View } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useAuth } from "@/store/auth";
import { useWishlist } from "@/store/wishlist";
import type { ProductListItem } from "@/types";

export function ProductCard({ product }: { product: ProductListItem }) {
  const effectivePrice = product.discountPrice ?? product.price;
  const hasDiscount = product.discountPrice != null;
  const user = useAuth((s) => s.user);
  const inWishlist = useWishlist((s) => s.idSet.has(product.id));
  const toggle = useWishlist((s) => s.toggle);

  async function onHeartPress() {
    if (!user) {
      router.push("/login");
      return;
    }
    await toggle(product.id);
  }

  return (
    <Pressable
      onPress={() => router.push(`/product/${product.id}`)}
      className="mb-3 flex-1 overflow-hidden rounded-2xl bg-white shadow-sm"
    >
      <View className="aspect-square w-full bg-gray-100">
        {product.primaryImageUrl ? (
          <Image
            source={{ uri: product.primaryImageUrl }}
            style={{ width: "100%", height: "100%" }}
            contentFit="cover"
            transition={200}
          />
        ) : (
          <View className="h-full w-full items-center justify-center">
            <Text className="text-gray-400">No image</Text>
          </View>
        )}
        <Pressable
          onPress={onHeartPress}
          hitSlop={8}
          className="absolute right-2 top-2 h-9 w-9 items-center justify-center rounded-full bg-white/90"
        >
          <Text style={{ fontSize: 18 }}>{inWishlist ? "❤️" : "🤍"}</Text>
        </Pressable>
      </View>

      <View className="p-3">
        <Text className="text-xs text-gray-500" numberOfLines={1}>
          {product.categoryName}
        </Text>
        <Text className="mt-1 font-semibold text-gray-900" numberOfLines={2}>
          {product.name}
        </Text>

        <View className="mt-2 flex-row items-end gap-2">
          <Text className="text-lg font-bold text-gray-900">
            ₾{effectivePrice.toFixed(2)}
          </Text>
          {hasDiscount ? (
            <Text className="text-sm text-gray-400 line-through">
              ₾{product.price.toFixed(2)}
            </Text>
          ) : null}
        </View>

        {product.reviewCount > 0 ? (
          <Text className="mt-1 text-xs text-gray-500">
            ⭐ {product.rating.toFixed(1)} ({product.reviewCount})
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}
