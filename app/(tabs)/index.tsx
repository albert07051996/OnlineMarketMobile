import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { productsApi } from "@/api/endpoints";
import { ProductCard } from "@/components/ProductCard";
import type { ProductListItem } from "@/types";

export default function HomeScreen() {
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");

  async function load(term?: string) {
    try {
      const result = await productsApi.list({
        search: term || undefined,
        pageSize: 20,
      });
      setProducts(result.items);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
      <View className="px-4 pt-3 pb-2">
        <Text className="text-2xl font-bold text-gray-900">Online Market</Text>
        <Text className="text-sm text-gray-500">Discover great products</Text>
      </View>

      <View className="px-4 pb-3">
        <TextInput
          className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-base"
          placeholder="Search products..."
          placeholderTextColor="#9ca3af"
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={() => load(search)}
          returnKeyType="search"
        />
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#2050ef" />
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(p) => p.id}
          numColumns={2}
          columnWrapperStyle={{ gap: 12, paddingHorizontal: 16 }}
          contentContainerStyle={{ paddingBottom: 24 }}
          renderItem={({ item }) => <ProductCard product={item} />}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                load(search);
              }}
            />
          }
          ListEmptyComponent={
            <View className="items-center pt-20">
              <Text className="text-gray-400">No products found</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
