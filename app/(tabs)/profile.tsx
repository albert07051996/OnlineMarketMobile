import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { usersApi } from "@/api/endpoints";
import { useAuth } from "@/store/auth";
import { Button } from "@/components/Button";
import type { UserProfile } from "@/types";

export default function ProfileScreen() {
  const { user, logout, initialized } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!initialized) return;
    if (!user) {
      setLoading(false);
      return;
    }
    usersApi
      .me()
      .then(setProfile)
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
        <Text className="text-4xl">👋</Text>
        <Text className="mt-3 text-xl font-bold text-gray-900">
          Welcome to Online Market
        </Text>
        <Text className="mt-1 text-center text-gray-500">
          Sign in to view your orders and more
        </Text>
        <View className="mt-6 w-full max-w-xs gap-3">
          <Button label="Sign in" onPress={() => router.push("/login")} fullWidth />
          <Button
            label="Create account"
            variant="outline"
            onPress={() => router.push("/register")}
            fullWidth
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View className="mb-5 items-center rounded-2xl bg-white p-5">
          <View className="h-20 w-20 items-center justify-center rounded-full bg-primary-100">
            <Text className="text-3xl font-bold text-primary-700">
              {profile?.firstName?.[0]}
            </Text>
          </View>
          <Text className="mt-3 text-xl font-bold text-gray-900">
            {profile?.firstName} {profile?.lastName}
          </Text>
          <Text className="text-gray-500">{profile?.email}</Text>
          <View className="mt-2 rounded-full bg-primary-50 px-3 py-1">
            <Text className="text-xs font-medium text-primary-700">
              {profile?.role}
            </Text>
          </View>
        </View>

        <MenuItem label="My Orders" onPress={() => router.push("/orders")} />
        <MenuItem label="My Wishlist" onPress={() => router.push("/wishlist")} />
        <MenuItem label="Addresses" onPress={() => router.push("/addresses")} />
        <MenuItem label="Edit Profile" onPress={() => {}} />

        <View className="mt-6">
          <Button label="Sign out" variant="outline" onPress={logout} fullWidth />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function MenuItem({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      className="mb-2 flex-row items-center justify-between rounded-xl bg-white p-4"
    >
      <Text className="text-base text-gray-900">{label}</Text>
      <Text className="text-gray-400">›</Text>
    </Pressable>
  );
}
