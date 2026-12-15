import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { useAuth } from "@/store/auth";

export default function LoginScreen() {
  const { login, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function onSubmit() {
    try {
      await login(email.trim(), password);
      router.replace("/(tabs)/profile");
    } catch (err: any) {
      Alert.alert("Sign in failed", err?.response?.data?.error ?? "Try again");
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{ padding: 24, flexGrow: 1, justifyContent: "center" }}
        >
          <Text className="text-3xl font-bold text-gray-900">Welcome back</Text>
          <Text className="mb-8 mt-1 text-gray-500">
            Sign in to continue shopping
          </Text>

          <Input
            label="Email"
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
          />
          <Input
            label="Password"
            secureTextEntry
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
          />

          <Button
            label="Sign in"
            onPress={onSubmit}
            loading={loading}
            fullWidth
          />

          <View className="mt-5 flex-row justify-center">
            <Text className="text-gray-500">Don't have an account? </Text>
            <Pressable onPress={() => router.replace("/register")}>
              <Text className="font-semibold text-primary-600">Sign up</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
