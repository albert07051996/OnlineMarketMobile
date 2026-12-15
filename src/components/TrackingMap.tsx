import { Text, View } from "react-native";
import type { Order } from "@/types";

const STEPS: Array<{ key: string; label: string }> = [
  { key: "Pending", label: "Placed" },
  { key: "Confirmed", label: "Confirmed" },
  { key: "Processing", label: "Processing" },
  { key: "Shipped", label: "Shipped" },
  { key: "Delivered", label: "Delivered" },
];

const PROGRESS_BY_STATUS: Record<string, number> = {
  Pending: 0.05,
  Confirmed: 0.25,
  Processing: 0.5,
  Shipped: 0.8,
  Delivered: 1,
  Cancelled: 0,
  Refunded: 0,
};

function statusIndex(status: string) {
  const i = STEPS.findIndex((s) => s.key === status);
  return i < 0 ? 0 : i;
}

export function TrackingMap({ order }: { order: Order }) {
  const status = order.status;
  const progress = PROGRESS_BY_STATUS[status] ?? 0;
  const terminal = status === "Cancelled" || status === "Refunded";
  const currentIdx = statusIndex(status);
  const addr = order.shippingAddress;

  if (terminal) {
    return (
      <View className="rounded-2xl bg-red-50 p-4">
        <Text className="font-semibold text-red-700">
          {status === "Cancelled" ? "Order cancelled" : "Refunded"}
        </Text>
        <Text className="mt-1 text-sm text-red-600">
          No active shipment for this order.
        </Text>
      </View>
    );
  }

  return (
    <View className="rounded-2xl border border-gray-100 bg-white p-4">
      <Text className="text-sm font-semibold text-gray-900">Shipment route</Text>

      {/* Route schematic */}
      <View className="mt-4">
        <View className="h-2 overflow-hidden rounded-full bg-gray-100">
          <View
            className="h-full bg-primary-500"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </View>
        <View className="mt-3 flex-row items-center justify-between">
          <View className="items-center">
            <View className="h-9 w-9 items-center justify-center rounded-full bg-gray-900">
              <Text style={{ fontSize: 16, color: "white" }}>🏬</Text>
            </View>
            <Text className="mt-1 text-[10px] text-gray-500">Warehouse</Text>
          </View>

          <View className="items-center" style={{ opacity: progress > 0 && progress < 1 ? 1 : 0.35 }}>
            <View className="h-10 w-10 items-center justify-center rounded-full bg-orange-500">
              <Text style={{ fontSize: 16, color: "white" }}>🚚</Text>
            </View>
            <Text className="mt-1 text-[10px] text-gray-500">In transit</Text>
          </View>

          <View className="items-center">
            <View
              className={`h-9 w-9 items-center justify-center rounded-full ${
                progress >= 1 ? "bg-green-600" : "bg-primary-600"
              }`}
            >
              <Text style={{ fontSize: 16, color: "white" }}>📍</Text>
            </View>
            <Text className="mt-1 text-[10px] text-gray-500">Destination</Text>
          </View>
        </View>
      </View>

      {/* Timeline */}
      <View className="mt-5">
        {STEPS.map((step, idx) => {
          const done = idx < currentIdx;
          const active = idx === currentIdx;
          return (
            <View key={step.key} className="flex-row">
              <View className="items-center">
                <View
                  className={`h-5 w-5 items-center justify-center rounded-full ${
                    done || active ? "bg-primary-600" : "bg-gray-200"
                  }`}
                >
                  {done ? (
                    <Text style={{ fontSize: 10, color: "white" }}>✓</Text>
                  ) : active ? (
                    <View className="h-2 w-2 rounded-full bg-white" />
                  ) : null}
                </View>
                {idx < STEPS.length - 1 ? (
                  <View
                    className={`w-0.5 flex-1 ${
                      done ? "bg-primary-500" : "bg-gray-200"
                    }`}
                    style={{ minHeight: 24 }}
                  />
                ) : null}
              </View>
              <View className="ml-3 pb-4">
                <Text
                  className={`text-sm font-medium ${
                    active
                      ? "text-primary-700"
                      : done
                      ? "text-gray-900"
                      : "text-gray-400"
                  }`}
                >
                  {step.label}
                </Text>
                {step.key === "Shipped" && order.shippedAt ? (
                  <Text className="text-xs text-gray-500">
                    {new Date(order.shippedAt).toLocaleDateString()}
                  </Text>
                ) : null}
                {step.key === "Delivered" && order.deliveredAt ? (
                  <Text className="text-xs text-gray-500">
                    {new Date(order.deliveredAt).toLocaleDateString()}
                  </Text>
                ) : null}
              </View>
            </View>
          );
        })}
      </View>

      {/* Destination address */}
      <View className="mt-2 rounded-xl bg-gray-50 p-3">
        <Text className="text-xs font-semibold uppercase tracking-wide text-gray-500">
          Deliver to
        </Text>
        <Text className="mt-1 text-sm text-gray-900">{addr.fullName}</Text>
        <Text className="text-sm text-gray-700">
          {addr.street}
          {addr.building ? `, ${addr.building}` : ""}
          {addr.apartment ? ` / ${addr.apartment}` : ""}
        </Text>
        <Text className="text-sm text-gray-700">
          {addr.city}
          {addr.district ? `, ${addr.district}` : ""}, {addr.country}
        </Text>
        {order.trackingNumber ? (
          <Text className="mt-2 text-xs text-gray-500">
            Tracking: <Text className="font-mono text-gray-900">{order.trackingNumber}</Text>
          </Text>
        ) : null}
      </View>
    </View>
  );
}
