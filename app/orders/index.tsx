import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { ordersApi } from "@/api/endpoints";
import { useAuth } from "@/store/auth";
import { Button } from "@/components/Button";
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

export default function OrdersListScreen() {
  const user = useAuth((s) => s.user);
  const initialized = useAuth((s) => s.initialized);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!initialized) return;
    if (!user) {
      setLoading(false);
      return;
    }
    ordersApi
      .mine(1, 30)
      .then((res) => setOrders(res.items))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, initialized]);

  if (!initialized || loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#2050ef" />
      </SafeAreaView>
    );
  }

  if (!user) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-gray-50 px-6">
        <Text className="text-4xl">📦</Text>
        <Text className="mt-3 text-xl font-bold text-gray-900">
          Sign in to view orders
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

  if (orders.length === 0) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-gray-50 px-6">
        <Text className="text-5xl">📦</Text>
        <Text className="mt-3 text-xl font-bold text-gray-900">No orders yet</Text>
        <Text className="mt-1 text-center text-gray-500">
          When you place your first order, it will appear here.
        </Text>
        <View className="mt-6 w-full max-w-xs">
          <Button
            label="Start shopping"
            onPress={() => router.replace("/(tabs)")}
            fullWidth
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
      <FlatList
        data={orders}
        keyExtractor={(o) => o.id}
        contentContainerStyle={{ padding: 16, gap: 10 }}
        renderItem={({ item }) => <OrderRow order={item} />}
      />
    </SafeAreaView>
  );
}

function OrderRow({ order }: { order: Order }) {
  const style = STATUS_STYLES[order.status] ?? STATUS_STYLES.Pending;
  return (
    <Pressable
      onPress={() => router.push(`/orders/${order.id}`)}
      className="rounded-2xl bg-white p-4"
    >
      <View className="flex-row items-start justify-between">
        <View className="flex-1">
          <Text className="text-xs text-gray-500">
            {new Date(order.createdAt).toLocaleDateString()}
          </Text>
          <Text className="mt-0.5 font-semibold text-gray-900">
            #{order.orderNumber}
          </Text>
        </View>
        <View className={`rounded-full px-2.5 py-1 ${style.bg}`}>
          <Text className={`text-xs font-medium ${style.text}`}>
            {order.status}
          </Text>
        </View>
      </View>
      <View className="mt-2 flex-row items-end justify-between">
        <Text className="text-sm text-gray-500">
          {order.items.length} item{order.items.length === 1 ? "" : "s"}
        </Text>
        <Text className="text-base font-bold text-gray-900">
          ₾{order.total.toFixed(2)}
        </Text>
      </View>
    </Pressable>
  );
}
