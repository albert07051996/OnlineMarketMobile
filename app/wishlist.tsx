import { useEffect } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useAuth } from "@/store/auth";
import { useCart } from "@/store/cart";
import { useWishlist } from "@/store/wishlist";
import { Button } from "@/components/Button";
import type { WishlistItem } from "@/types";

export default function WishlistScreen() {
  const user = useAuth((s) => s.user);
  const initialized = useAuth((s) => s.initialized);
  const { items, loading, loaded, load, toggle } = useWishlist();
  const addToCart = useCart((s) => s.add);

  useEffect(() => {
    if (initialized && user && !loaded) {
      load();
    }
  }, [initialized, user, loaded, load]);

  if (!initialized) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#2050ef" />
      </SafeAreaView>
    );
  }

  if (!user) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-gray-50 px-6">
        <Text className="text-4xl">🤍</Text>
        <Text className="mt-3 text-xl font-bold text-gray-900">
          Sign in for your wishlist
        </Text>
        <Text className="mt-1 text-center text-gray-500">
          Save products and come back to them anytime.
        </Text>
        <View className="mt-6 w-full max-w-xs">
          <Button
            label="Sign in"
            onPress={() => router.push("/login")}
            fullWidth
          />
        </View>
      </SafeAreaView>
    );
  }

  if (loading && items.length === 0) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#2050ef" />
      </SafeAreaView>
    );
  }

  if (items.length === 0) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-gray-50 px-6">
        <Text className="text-5xl">🤍</Text>
        <Text className="mt-3 text-xl font-bold text-gray-900">
          Your wishlist is empty
        </Text>
        <Text className="mt-1 text-center text-gray-500">
          Tap the heart on any product to save it here.
        </Text>
        <View className="mt-6 w-full max-w-xs">
          <Button
            label="Browse products"
            onPress={() => router.replace("/(tabs)")}
            fullWidth
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
      <View className="px-4 pb-2 pt-4">
        <Text className="text-2xl font-bold text-gray-900">My Wishlist</Text>
        <Text className="text-sm text-gray-500">{items.length} saved</Text>
      </View>
      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        renderItem={({ item }) => (
          <Row
            item={item}
            onRemove={() => toggle(item.productId)}
            onAdd={async () => {
              try {
                await addToCart(item.productId, 1);
                Alert.alert("Added to cart", item.productName);
              } catch (err: any) {
                Alert.alert(
                  "Could not add",
                  err?.response?.data?.error ?? "Try again"
                );
              }
            }}
          />
        )}
      />
    </SafeAreaView>
  );
}

function Row({
  item,
  onRemove,
  onAdd,
}: {
  item: WishlistItem;
  onRemove: () => void;
  onAdd: () => void;
}) {
  const price = item.discountPrice ?? item.price;
  const hasDiscount = item.discountPrice != null;

  return (
    <View className="flex-row rounded-2xl bg-white p-3">
      <Pressable
        onPress={() => router.push(`/product/${item.productId}`)}
        className="h-24 w-24 overflow-hidden rounded-xl bg-gray-100"
      >
        {item.primaryImageUrl ? (
          <Image
            source={{ uri: item.primaryImageUrl }}
            style={{ width: "100%", height: "100%" }}
            contentFit="cover"
          />
        ) : null}
      </Pressable>
      <View className="ml-3 flex-1 justify-between">
        <Pressable onPress={() => router.push(`/product/${item.productId}`)}>
          <Text className="font-semibold text-gray-900" numberOfLines={2}>
            {item.productName}
          </Text>
          <View className="mt-1 flex-row items-end gap-2">
            <Text className="text-base font-bold text-gray-900">
              ₾{price.toFixed(2)}
            </Text>
            {hasDiscount ? (
              <Text className="text-xs text-gray-400 line-through">
                ₾{item.price.toFixed(2)}
              </Text>
            ) : null}
          </View>
          {item.stock <= 0 ? (
            <Text className="mt-1 text-xs text-red-600">Out of stock</Text>
          ) : null}
        </Pressable>
        <View className="flex-row gap-2">
          <Pressable
            onPress={onAdd}
            disabled={item.stock <= 0}
            className={`flex-1 items-center rounded-lg py-2 ${
              item.stock > 0 ? "bg-primary-600" : "bg-gray-300"
            }`}
          >
            <Text className="text-xs font-semibold text-white">Add to cart</Text>
          </Pressable>
          <Pressable
            onPress={onRemove}
            className="items-center justify-center rounded-lg bg-red-50 px-3"
          >
            <Text style={{ fontSize: 16 }}>🗑️</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
