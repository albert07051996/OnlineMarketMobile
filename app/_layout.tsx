import "../global.css";
import { useEffect, useRef } from "react";
import { router, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as Notifications from "expo-notifications";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useAuth } from "@/store/auth";
import { registerForPushAsync } from "@/lib/push";

export default function RootLayout() {
  const init = useAuth((s) => s.init);
  const user = useAuth((s) => s.user);
  const didRegister = useRef(false);

  useEffect(() => {
    init();
  }, [init]);

  useEffect(() => {
    if (user && !didRegister.current) {
      didRegister.current = true;
      registerForPushAsync();
    }
    if (!user) {
      didRegister.current = false;
    }
  }, [user]);

  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as
        | { orderId?: string; type?: string }
        | undefined;
      if (data?.orderId) {
        router.push(`/orders/${data.orderId}`);
      }
    });
    return () => sub.remove();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="product/[id]" options={{ headerShown: true, title: "" }} />
          <Stack.Screen name="checkout" options={{ headerShown: true, title: "Checkout" }} />
          <Stack.Screen name="wishlist" options={{ headerShown: true, title: "Wishlist" }} />
          <Stack.Screen name="orders/index" options={{ headerShown: true, title: "My Orders" }} />
          <Stack.Screen name="orders/[id]" options={{ headerShown: true, title: "Order" }} />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
