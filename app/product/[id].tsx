import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { productsApi } from "@/api/endpoints";
import { useAuth } from "@/store/auth";
import { useCart } from "@/store/cart";
import { useWishlist } from "@/store/wishlist";
import { Button } from "@/components/Button";
import { ReviewsSection } from "@/components/ReviewsSection";
import type { ProductDetail, ProductReviewSummary } from "@/types";

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [adding, setAdding] = useState(false);
  const [liveSummary, setLiveSummary] = useState<ProductReviewSummary | null>(
    null
  );
  const addToCart = useCart((s) => s.add);
  const user = useAuth((s) => s.user);
  const inWishlist = useWishlist((s) => (id ? s.idSet.has(id) : false));
  const toggleWish = useWishlist((s) => s.toggle);

  useEffect(() => {
    if (!id) return;
    productsApi
      .get(id)
      .then(setProduct)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  async function onAddToCart() {
    if (!product) return;
    setAdding(true);
    try {
      await addToCart(product.id, 1);
      Alert.alert("Added to cart", `${product.name} is now in your cart.`);
    } catch (err: any) {
      Alert.alert(
        "Could not add",
        err?.response?.data?.error ?? "Please sign in and try again"
      );
    } finally {
      setAdding(false);
    }
  }

  async function onHeart() {
    if (!product) return;
    if (!user) {
      router.push("/login");
      return;
    }
    await toggleWish(product.id);
  }

  if (loading || !product) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#2050ef" />
      </SafeAreaView>
    );
  }

  const price = product.discountPrice ?? product.price;
  const hasDiscount = product.discountPrice != null;
  const image = product.images[activeImage];
  const avg = liveSummary?.averageRating ?? product.rating;
  const count = liveSummary?.reviewCount ?? product.reviewCount;

  return (
    <View className="flex-1 bg-white">
      <ScrollView>
        <View className="aspect-square w-full bg-gray-100">
          {image ? (
            <Image
              source={{ uri: image.url }}
              style={{ width: "100%", height: "100%" }}
              contentFit="cover"
            />
          ) : null}
          <Pressable
            onPress={onHeart}
            hitSlop={8}
            className="absolute right-4 top-4 h-11 w-11 items-center justify-center rounded-full bg-white/95 shadow-sm"
          >
            <Text style={{ fontSize: 22 }}>{inWishlist ? "❤️" : "🤍"}</Text>
          </Pressable>
        </View>

        {product.images.length > 1 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingTop: 12 }}
          >
            {product.images.map((img, idx) => (
              <Pressable key={img.id} onPress={() => setActiveImage(idx)}>
                <View
                  className={`h-16 w-16 overflow-hidden rounded-lg border-2 ${
                    activeImage === idx ? "border-primary-500" : "border-transparent"
                  }`}
                >
                  <Image
                    source={{ uri: img.url }}
                    style={{ width: "100%", height: "100%" }}
                  />
                </View>
              </Pressable>
            ))}
          </ScrollView>
        ) : null}

        <View className="p-5">
          <Text className="text-xs text-gray-500">{product.categoryName}</Text>
          <Text className="mt-1 text-2xl font-bold text-gray-900">
            {product.name}
          </Text>

          <View className="mt-3 flex-row items-end gap-3">
            <Text className="text-3xl font-bold text-gray-900">
              ₾{price.toFixed(2)}
            </Text>
            {hasDiscount ? (
              <Text className="mb-1 text-base text-gray-400 line-through">
                ₾{product.price.toFixed(2)}
              </Text>
            ) : null}
          </View>

          {count > 0 ? (
            <Text className="mt-2 text-sm text-gray-500">
              ⭐ {avg.toFixed(1)} · {count} review{count === 1 ? "" : "s"}
            </Text>
          ) : null}

          <Text className="mt-4 text-sm text-gray-600">
            {product.stock > 0
              ? `${product.stock} in stock`
              : "Out of stock"}{" "}
            · Seller: {product.sellerName}
          </Text>

          <View className="mt-6 h-px bg-gray-100" />

          <Text className="mt-5 text-base font-semibold text-gray-900">
            Description
          </Text>
          <Text className="mt-2 text-sm leading-6 text-gray-700">
            {product.description}
          </Text>

          <ReviewsSection
            productId={product.id}
            onSummaryChange={setLiveSummary}
          />
        </View>
      </ScrollView>

      <View className="border-t border-gray-100 bg-white px-5 py-4">
        <Button
          label={product.stock > 0 ? "Add to cart" : "Out of stock"}
          onPress={onAddToCart}
          loading={adding}
          disabled={product.stock <= 0}
          fullWidth
        />
      </View>
    </View>
  );
}
