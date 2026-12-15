import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { categoriesApi } from "@/api/endpoints";
import type { Category } from "@/types";

export default function CategoriesScreen() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    categoriesApi
      .list()
      .then(setCategories)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
      <View className="px-4 pt-3 pb-4">
        <Text className="text-2xl font-bold text-gray-900">Categories</Text>
      </View>

      {loading ? (
        <ActivityIndicator className="mt-10" size="large" color="#2050ef" />
      ) : (
        <FlatList
          data={categories}
          keyExtractor={(c) => c.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
          renderItem={({ item }) => (
            <Pressable
              className="mb-3 flex-row items-center justify-between rounded-2xl bg-white p-4"
              onPress={() =>
                router.push({
                  pathname: "/",
                  params: { categoryId: item.id },
                })
              }
            >
              <View>
                <Text className="text-base font-semibold text-gray-900">
                  {item.name}
                </Text>
                <Text className="text-xs text-gray-500">
                  {item.productCount} products
                </Text>
              </View>
              <Text className="text-gray-400">›</Text>
            </Pressable>
          )}
          ListEmptyComponent={
            <View className="items-center pt-20">
              <Text className="text-gray-400">No categories yet</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
