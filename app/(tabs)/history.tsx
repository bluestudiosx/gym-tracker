import { Alert, Pressable, SectionList, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { useState } from "react";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { useWorkout } from "@/lib/workout-context";
import { formatDuration, formatVolume, groupWorkoutsByMonth } from "@/lib/helpers";
import { Workout } from "@/lib/types";

export default function HistoryScreen() {
  const colors = useDynamicColors();
  const { workouts, removeWorkout, loading } = useWorkout();
  const [search, setSearch] = useState("");

  const filtered = search.trim()
    ? workouts.filter(
        (w) =>
          w.name.toLowerCase().includes(search.toLowerCase()) ||
          w.exercises.some((e) => e.name.toLowerCase().includes(search.toLowerCase()))
      )
    : workouts;

  const sections = groupWorkoutsByMonth(filtered);

  function handlePress(id: string) {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/workout/${id}` as never);
  }

  function handleDelete(workout: Workout) {
    Alert.alert(
      "Delete Workout",
      `Are you sure you want to delete "${workout.name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            removeWorkout(workout.id);
          },
        },
      ]
    );
  }

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 }}>
        <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground, marginBottom: 12 }}>
          History
        </Text>
        {/* Search */}
        <View style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: colors.surface,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: colors.border,
          paddingHorizontal: 12,
          paddingVertical: 10,
          gap: 8,
        }}>
          <IconSymbol name="list.bullet" size={18} color={colors.muted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search workouts..."
            placeholderTextColor={colors.muted}
            style={{ flex: 1, fontSize: 15, color: colors.foreground }}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <IconSymbol name="xmark.circle.fill" size={18} color={colors.muted} />
            </Pressable>
          )}
        </View>
      </View>

      {loading ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color: colors.muted }}>Loading...</Text>
        </View>
      ) : filtered.length === 0 ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 32 }}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>🏋️</Text>
          <Text style={{ fontSize: 18, fontWeight: "700", color: colors.foreground, marginBottom: 8 }}>
            {search ? "No results found" : "No workouts yet"}
          </Text>
          <Text style={{ fontSize: 14, color: colors.muted, textAlign: "center" }}>
            {search ? "Try a different search term" : "Start your first workout to see it here!"}
          </Text>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
          renderSectionHeader={({ section: { title } }) => (
            <View style={{ paddingVertical: 10, paddingTop: 16 }}>
              <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, letterSpacing: 0.5 }}>
                {title.toUpperCase()}
              </Text>
            </View>
          )}
          renderItem={({ item }) => (
            <HistoryWorkoutCard
              workout={item}
              colors={colors}
              onPress={() => handlePress(item.id)}
              onDelete={() => handleDelete(item)}
            />
          )}
          showsVerticalScrollIndicator={false}
          stickySectionHeadersEnabled={false}
        />
      )}
    </ScreenContainer>
  );
}

function HistoryWorkoutCard({
  workout,
  colors,
  onPress,
  onDelete,
}: {
  workout: Workout;
  colors: ReturnType<typeof useDynamicColors>;
  onPress: () => void;
  onDelete: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => ({
        backgroundColor: colors.surface,
        borderRadius: 16,
        padding: 16,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: colors.border,
        flexDirection: "row",
        alignItems: "center",
        opacity: pressed ? 0.75 : 1,
      })}
      onPress={onPress}
    >
      {/* Left: Date badge */}
      <View style={{
        width: 48,
        height: 52,
        borderRadius: 12,
        backgroundColor: `${colors.primary}18`,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 14,
      }}>
        <Text style={{ fontSize: 10, fontWeight: "700", color: colors.primary, letterSpacing: 0.3 }}>
          {new Date(workout.date).toLocaleDateString("en-US", { month: "short" }).toUpperCase()}
        </Text>
        <Text style={{ fontSize: 22, fontWeight: "800", color: colors.primary, lineHeight: 26 }}>
          {new Date(workout.date).getDate()}
        </Text>
      </View>

      {/* Middle: Info */}
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground, marginBottom: 4 }}>
          {workout.name || "Workout"}
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          <Text style={{ fontSize: 12, color: colors.muted }}>
            ⏱ {formatDuration(workout.durationSeconds)}
          </Text>
          <Text style={{ fontSize: 12, color: colors.muted }}>
            💪 {workout.exercises.length} exercises
          </Text>
          {workout.totalVolumeKg > 0 && (
            <Text style={{ fontSize: 12, color: colors.primary, fontWeight: "600" }}>
              {formatVolume(workout.totalVolumeKg)}
            </Text>
          )}
        </View>
        {workout.photoUris.length > 0 && (
          <Text style={{ fontSize: 11, color: colors.muted, marginTop: 3 }}>
            📷 {workout.photoUris.length} photo{workout.photoUris.length > 1 ? "s" : ""}
          </Text>
        )}
      </View>

      {/* Right: Actions */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Pressable
          onPress={onDelete}
          style={({ pressed }) => ({
            padding: 6,
            opacity: pressed ? 0.6 : 1,
          })}
          hitSlop={8}
        >
          <IconSymbol name="trash" size={18} color={colors.error} />
        </Pressable>
        <IconSymbol name="chevron.right" size={18} color={colors.muted} />
      </View>
    </Pressable>
  );
}
