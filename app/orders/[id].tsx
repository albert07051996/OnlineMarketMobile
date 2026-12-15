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
import { ordersApi } from "@/api/endpoints";
import { Button } from "@/components/Button";
import { TrackingMap } from "@/components/TrackingMap";
import type { Order } from "@/types";

const STATUS_STYLES: Record<string, { bg: string; text: string }> = {
  Pending: { bg: "bg-amber-50", text: "text-amber-700" },
  Confirmed: { bg: "bg-blue-50", text: "text-blue-700" },
  Processing: { bg: "bg-indigo-50", text: "text-indigo-700" },
  Shipped: { bg: "bg-primary-50", text: "text-primary-700" },
  Delivered: { bg: "bg-green-50", text: "text-green-700" },
  Cancelled: { bg: "bg-red-50", text: "text-red-700" },
  Refunded: { bg: "bg-gray-100", text: "text-gray-700" },
};

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (!id) return;
    ordersApi
      .get(id)
      .then(setOrder)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  async function onCancel() {
    if (!order) return;
    setCancelling(true);
    try {
      await ordersApi.cancel(order.id);
      const refreshed = await ordersApi.get(order.id);
      setOrder(refreshed);
    } catch (err: any) {
      Alert.alert(
        "Cannot cancel",
        err?.response?.data?.error ?? "Order can no longer be cancelled."
      );
    } finally {
      setCancelling(false);
    }
  }

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#2050ef" />
      </SafeAreaView>
    );
  }

  if (!order) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-gray-50 px-6">
        <Text className="text-xl font-semibold text-gray-900">
          Order not found
        </Text>
        <View className="mt-6 w-full max-w-xs">
          <Button
            label="Back to orders"
            onPress={() => router.replace("/orders")}
            fullWidth
          />
        </View>
      </SafeAreaView>
    );
  }

  const canCancel =
    order.status === "Pending" || order.status === "Confirmed";
  const style = STATUS_STYLES[order.status] ?? STATUS_STYLES.Pending;

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={["bottom"]}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <View className="rounded-2xl bg-white p-4">
          <View className="flex-row items-start justify-between">
            <View>
              <Text className="text-xs text-gray-500">Order</Text>
              <Text className="mt-0.5 text-lg font-bold text-gray-900">
                #{order.orderNumber}
              </Text>
              <Text className="mt-1 text-xs text-gray-500">
                Placed {new Date(order.createdAt).toLocaleString()}
              </Text>
            </View>
            <View className={`rounded-full px-3 py-1 ${style.bg}`}>
              <Text className={`text-xs font-semibold ${style.text}`}>
                {order.status}
              </Text>
            </View>
          </View>
        </View>

        <TrackingMap order={order} />

        <View className="rounded-2xl bg-white p-4">
          <Text className="text-sm font-semibold text-gray-900">Items</Text>
          <View className="mt-3 gap-3">
            {order.items.map((it) => (
              <Pressable
                key={it.id}
                onPress={() => router.push(`/product/${it.productId}`)}
                className="flex-row items-center"
              >
                <View className="h-14 w-14 overflow-hidden rounded-lg bg-gray-100">
                  {it.productImageUrl ? (
                    <Image
                      source={{ uri: it.productImageUrl }}
                      style={{ width: "100%", height: "100%" }}
                      contentFit="cover"
                    />
                  ) : null}
                </View>
                <View className="ml-3 flex-1">
                  <Text className="text-sm font-medium text-gray-900" numberOfLines={2}>
                    {it.productName}
                  </Text>
                  <Text className="text-xs text-gray-500">
                    {it.quantity} × ₾{it.unitPrice.toFixed(2)}
                  </Text>
                </View>
                <Text className="text-sm font-semibold text-gray-900">
                  ₾{it.totalPrice.toFixed(2)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View className="rounded-2xl bg-white p-4">
          <Text className="text-sm font-semibold text-gray-900">Summary</Text>
          <Row label="Subtotal" value={`₾${order.subtotal.toFixed(2)}`} />
          <Row label="Shipping" value={`₾${order.shippingFee.toFixed(2)}`} />
          <Row label="Tax" value={`₾${order.tax.toFixed(2)}`} />
          <View className="mt-2 h-px bg-gray-100" />
          <View className="mt-2 flex-row justify-between">
            <Text className="text-base font-bold text-gray-900">Total</Text>
            <Text className="text-base font-bold text-gray-900">
              ₾{order.total.toFixed(2)}
            </Text>
          </View>
        </View>

        {canCancel ? (
          <Button
            label="Cancel order"
            variant="outline"
            onPress={onCancel}
            loading={cancelling}
            fullWidth
          />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="mt-2 flex-row justify-between">
      <Text className="text-sm text-gray-600">{label}</Text>
      <Text className="text-sm text-gray-900">{value}</Text>
    </View>
  );
}
