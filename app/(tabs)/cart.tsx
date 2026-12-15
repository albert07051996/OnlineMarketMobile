import { useEffect } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useCart } from "@/store/cart";
import { Button } from "@/components/Button";

export default function CartScreen() {
  const { cart, loading, load, update, remove } = useCart();

  useEffect(() => {
    load().catch(() => {});
  }, []);

  if (loading && !cart) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#2050ef" />
      </SafeAreaView>
    );
  }

  const items = cart?.items ?? [];
  const isEmpty = items.length === 0;

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
      <View className="px-4 pt-3 pb-4">
        <Text className="text-2xl font-bold text-gray-900">Your Cart</Text>
        {!isEmpty ? (
          <Text className="text-sm text-gray-500">
            {cart!.itemCount} items · ₾{cart!.subtotal.toFixed(2)}
          </Text>
        ) : null}
      </View>

      {isEmpty ? (
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-4xl">🛒</Text>
          <Text className="mt-3 text-base text-gray-500">
            Your cart is empty
          </Text>
          <View className="mt-5 w-56">
            <Button
              label="Browse products"
              onPress={() => router.push("/")}
              fullWidth
            />
          </View>
        </View>
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={(i) => i.id}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
            renderItem={({ item }) => (
              <View className="mb-3 flex-row rounded-2xl bg-white p-3">
                <View className="h-20 w-20 overflow-hidden rounded-xl bg-gray-100">
                  {item.productImageUrl ? (
                    <Image
                      source={{ uri: item.productImageUrl }}
                      style={{ width: "100%", height: "100%" }}
                      contentFit="cover"
                    />
                  ) : null}
                </View>
                <View className="ml-3 flex-1">
                  <Text className="font-semibold text-gray-900" numberOfLines={2}>
                    {item.productName}
                  </Text>
                  <Text className="mt-1 text-sm text-gray-500">
                    ₾{(item.discountPrice ?? item.unitPrice).toFixed(2)} ea
                  </Text>
                  <View className="mt-2 flex-row items-center justify-between">
                    <View className="flex-row items-center rounded-lg border border-gray-200">
                      <Pressable
                        className="h-8 w-8 items-center justify-center"
                        onPress={() =>
                          item.quantity > 1 &&
                          update(item.id, item.quantity - 1)
                        }
                      >
                        <Text className="text-lg">−</Text>
                      </Pressable>
                      <Text className="w-8 text-center">{item.quantity}</Text>
                      <Pressable
                        className="h-8 w-8 items-center justify-center"
                        onPress={() =>
                          item.quantity < item.stock &&
                          update(item.id, item.quantity + 1)
                        }
                      >
                        <Text className="text-lg">+</Text>
                      </Pressable>
                    </View>
                    <Pressable onPress={() => remove(item.id)}>
                      <Text className="text-sm text-red-500">Remove</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            )}
          />

          <View className="border-t border-gray-200 bg-white px-4 py-4">
            <View className="mb-3 flex-row justify-between">
              <Text className="text-base text-gray-600">Subtotal</Text>
              <Text className="text-lg font-bold text-gray-900">
                ₾{cart!.subtotal.toFixed(2)}
              </Text>
            </View>
            <Button
              label="Checkout"
              onPress={() => router.push("/checkout")}
              fullWidth
            />
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
