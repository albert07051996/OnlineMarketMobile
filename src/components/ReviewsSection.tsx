import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, Text, TextInput, View } from "react-native";
import { reviewsApi } from "@/api/endpoints";
import { useAuth } from "@/store/auth";
import { Button } from "@/components/Button";
import type { ProductReviewSummary, Review } from "@/types";

interface Props {
  productId: string;
  onSummaryChange?: (summary: ProductReviewSummary | null) => void;
}

export function ReviewsSection({ productId, onSummaryChange }: Props) {
  const user = useAuth((s) => s.user);
  const [list, setList] = useState<Review[]>([]);
  const [summary, setSummary] = useState<ProductReviewSummary | null>(null);
  const [mine, setMine] = useState<Review | null>(null);
  const [eligible, setEligible] = useState(true);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  async function refresh() {
    setLoading(true);
    try {
      const [listRes, summaryRes] = await Promise.all([
        reviewsApi.list(productId, 1, 20),
        reviewsApi.summary(productId),
      ]);
      setList(listRes.items);
      setSummary(summaryRes);
      onSummaryChange?.(summaryRes);

      if (user) {
        try {
          const own = await reviewsApi.mine(productId);
          setMine(own);
          setEligible(true);
          if (own) {
            setRating(own.rating);
            setComment(own.comment ?? "");
          }
        } catch (err: any) {
          if (err?.response?.status === 403) {
            setEligible(false);
          } else if (err?.response?.status === 404) {
            setMine(null);
            setEligible(true);
          }
        }
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, [productId, user?.userId]);

  async function onSubmit() {
    if (!user) return;
    setSaving(true);
    try {
      if (mine) {
        await reviewsApi.update(mine.id, rating, comment || null);
      } else {
        await reviewsApi.create(productId, rating, comment || null);
      }
      await refresh();
    } catch (err: any) {
      Alert.alert("Could not save review", err?.response?.data?.error ?? "Try again");
    } finally {
      setSaving(false);
    }
  }

  async function onDelete() {
    if (!mine) return;
    try {
      await reviewsApi.remove(mine.id);
      setMine(null);
      setComment("");
      setRating(5);
      await refresh();
    } catch (err: any) {
      Alert.alert("Could not delete", err?.response?.data?.error ?? "Try again");
    }
  }

  if (loading) {
    return (
      <View className="items-center py-6">
        <ActivityIndicator color="#2050ef" />
      </View>
    );
  }

  const total = summary?.reviewCount ?? 0;

  return (
    <View className="mt-6">
      <Text className="text-lg font-bold text-gray-900">Reviews</Text>

      {total === 0 ? (
        <Text className="mt-2 text-sm text-gray-500">No reviews yet.</Text>
      ) : (
        <View className="mt-3 rounded-2xl bg-gray-50 p-4">
          <View className="flex-row items-center gap-3">
            <Text className="text-3xl font-bold text-gray-900">
              {summary!.averageRating.toFixed(1)}
            </Text>
            <View>
              <Stars value={summary!.averageRating} size={16} />
              <Text className="mt-1 text-xs text-gray-500">
                {total} review{total === 1 ? "" : "s"}
              </Text>
            </View>
          </View>

          <View className="mt-3 gap-1">
            {[5, 4, 3, 2, 1].map((n) => {
              const c = summary!.distribution?.[String(n)] ?? 0;
              const pct = total > 0 ? Math.round((c / total) * 100) : 0;
              return (
                <View key={n} className="flex-row items-center gap-2">
                  <Text className="w-6 text-xs text-gray-600">{n}★</Text>
                  <View className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200">
                    <View
                      style={{ width: `${pct}%` }}
                      className="h-full bg-primary-500"
                    />
                  </View>
                  <Text className="w-8 text-right text-xs text-gray-500">{c}</Text>
                </View>
              );
            })}
          </View>
        </View>
      )}

      {user ? (
        eligible ? (
          <View className="mt-5 rounded-2xl border border-gray-100 p-4">
            <Text className="font-semibold text-gray-900">
              {mine ? "Update your review" : "Write a review"}
            </Text>
            <View className="mt-2 flex-row">
              {[1, 2, 3, 4, 5].map((n) => (
                <Pressable key={n} onPress={() => setRating(n)} hitSlop={8}>
                  <Text style={{ fontSize: 28, marginRight: 4 }}>
                    {n <= rating ? "⭐" : "☆"}
                  </Text>
                </Pressable>
              ))}
            </View>
            <TextInput
              className="mt-3 min-h-[80px] rounded-lg border border-gray-200 p-3 text-sm text-gray-900"
              placeholder="Share your experience (optional)"
              multiline
              value={comment}
              onChangeText={setComment}
              style={{ textAlignVertical: "top" }}
            />
            <View className="mt-3 flex-row gap-2">
              <View className="flex-1">
                <Button
                  label={mine ? "Update review" : "Submit review"}
                  onPress={onSubmit}
                  loading={saving}
                  fullWidth
                />
              </View>
              {mine ? (
                <Pressable
                  onPress={onDelete}
                  className="items-center justify-center rounded-lg bg-red-50 px-4"
                >
                  <Text className="text-sm font-medium text-red-600">Delete</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        ) : (
          <View className="mt-5 rounded-2xl bg-amber-50 p-4">
            <Text className="text-sm text-amber-800">
              Only customers who received this product can leave a review.
            </Text>
          </View>
        )
      ) : (
        <View className="mt-5 rounded-2xl bg-gray-50 p-4">
          <Text className="text-sm text-gray-600">
            Sign in to write a review.
          </Text>
        </View>
      )}

      {list.length > 0 ? (
        <View className="mt-5 gap-3">
          {list.map((r) => (
            <View key={r.id} className="rounded-2xl border border-gray-100 p-4">
              <View className="flex-row items-center justify-between">
                <Text className="font-semibold text-gray-900">{r.userName}</Text>
                <Text className="text-xs text-gray-500">
                  {new Date(r.createdAt).toLocaleDateString()}
                </Text>
              </View>
              <Stars value={r.rating} size={14} />
              {r.comment ? (
                <Text className="mt-2 text-sm text-gray-700">{r.comment}</Text>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <View className="flex-row">
      {[1, 2, 3, 4, 5].map((n) => (
        <Text key={n} style={{ fontSize: size, marginRight: 2 }}>
          {n <= Math.round(value) ? "⭐" : "☆"}
        </Text>
      ))}
    </View>
  );
}
