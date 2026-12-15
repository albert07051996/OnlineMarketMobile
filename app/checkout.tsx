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
import { router } from "expo-router";
import { ordersApi, usersApi } from "@/api/endpoints";
import { useCart } from "@/store/cart";
import { Button } from "@/components/Button";
import type { Address } from "@/types";

export default function CheckoutScreen() {
  const { cart, clear } = useCart();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    usersApi
      .addresses()
      .then((list) => {
        setAddresses(list);
        setSelected(list.find((a) => a.isDefault)?.id ?? list[0]?.id ?? null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function placeOrder() {
    if (!selected) {
      Alert.alert("Pick an address", "Please add a delivery address first.");
      return;
    }
    setPlacing(true);
    try {
      const order = await ordersApi.checkout(selected);
      await clear();
      Alert.alert(
        "Order placed",
        `Order ${order.orderNumber} created successfully!`
      );
      router.replace("/(tabs)/profile");
    } catch (err: any) {
      Alert.alert(
        "Checkout failed",
        err?.response?.data?.error ?? "Please try again"
      );
    } finally {
      setPlacing(false);
    }
  }

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#2050ef" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text className="mb-3 text-base font-semibold text-gray-900">
          Delivery address
        </Text>

        {addresses.length === 0 ? (
          <View className="rounded-2xl bg-white p-5">
            <Text className="text-gray-500">
              You don't have any addresses yet.
            </Text>
            <View className="mt-3">
              <Button
                label="Add address"
                variant="outline"
                onPress={() => router.push("/addresses/new")}
              />
            </View>
          </View>
        ) : (
          addresses.map((a) => (
            <Pressable
              key={a.id}
              onPress={() => setSelected(a.id)}
              className={`mb-3 rounded-2xl border-2 bg-white p-4 ${
                selected === a.id ? "border-primary-500" : "border-transparent"
              }`}
            >
              <Text className="font-semibold text-gray-900">{a.fullName}</Text>
              <Text className="text-sm text-gray-600">
                {a.street}
                {a.building ? `, ${a.building}` : ""}
                {a.apartment ? `, apt ${a.apartment}` : ""}
              </Text>
              <Text className="text-sm text-gray-600">
                {a.city}, {a.country}
              </Text>
              <Text className="text-sm text-gray-600">{a.phoneNumber}</Text>
            </Pressable>
          ))
        )}

        <View className="mt-5 rounded-2xl bg-white p-4">
          <Text className="mb-2 text-base font-semibold text-gray-900">
            Order summary
          </Text>
          {cart?.items.map((i) => (
            <View key={i.id} className="flex-row justify-between py-1">
              <Text className="flex-1 text-gray-700" numberOfLines={1}>
                {i.productName} × {i.quantity}
              </Text>
              <Text className="text-gray-900">
                ₾{i.lineTotal.toFixed(2)}
              </Text>
            </View>
          ))}
          <View className="mt-3 border-t border-gray-100 pt-3">
            <View className="flex-row justify-between">
              <Text className="text-gray-600">Subtotal</Text>
              <Text className="text-gray-900">
                ₾{cart?.subtotal.toFixed(2) ?? "0.00"}
              </Text>
            </View>
            <View className="mt-1 flex-row justify-between">
              <Text className="text-gray-600">Shipping</Text>
              <Text className="text-gray-900">₾5.00</Text>
            </View>
            <View className="mt-2 flex-row justify-between border-t border-gray-100 pt-2">
              <Text className="text-base font-bold text-gray-900">Total</Text>
              <Text className="text-base font-bold text-gray-900">
                ₾{((cart?.subtotal ?? 0) + 5).toFixed(2)}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View className="border-t border-gray-200 bg-white px-4 py-4">
        <Button
          label="Place order"
          loading={placing}
          disabled={!selected || (cart?.items.length ?? 0) === 0}
          onPress={placeOrder}
          fullWidth
        />
      </View>
    </SafeAreaView>
  );
}
