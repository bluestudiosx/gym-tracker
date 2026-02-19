import {
  Alert,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { Share } from "react-native";
import { generateShareText } from "@/lib/reports";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useWorkout } from "@/lib/workout-context";
import { formatDuration, formatFullDate, formatTime, formatVolume } from "@/lib/helpers";

export default function WorkoutDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const { workouts, removeWorkout } = useWorkout();
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const workout = workouts.find((w) => w.id === id);

  if (!workout) {
    return (
      <ScreenContainer>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color: colors.muted }}>Workout not found</Text>
          <Pressable onPress={() => router.back()} style={{ marginTop: 16 }}>
            <Text style={{ color: colors.primary, fontWeight: "600" }}>Go Back</Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  function handleDelete() {
    Alert.alert(
      "Delete Workout",
      `Are you sure you want to delete "${workout!.name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            await removeWorkout(workout!.id);
            router.replace("/(tabs)/history" as never);
          },
        },
      ]
    );
  }

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 20,
          paddingVertical: 14,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        }}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => ({ padding: 4, marginRight: 12, opacity: pressed ? 0.6 : 1 })}
          >
            <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 20, fontWeight: "800", color: colors.foreground }} numberOfLines={1}>
              {workout.name}
            </Text>
            <Text style={{ fontSize: 13, color: colors.muted, marginTop: 2 }}>
              {formatFullDate(workout.date)} · {formatTime(workout.date)}
            </Text>
          </View>
          <Pressable
            onPress={async () => {
              if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              const text = generateShareText(workout);
              try {
                if (Platform.OS === "web") {
                  if (navigator.clipboard) await navigator.clipboard.writeText(text);
                } else {
                  await Share.share({ message: text });
                }
              } catch (e) { console.error("Share error:", e); }
            }}
            style={({ pressed }) => ({ padding: 8, marginRight: 8, opacity: pressed ? 0.6 : 1 })}
            hitSlop={8}
          >
            <IconSymbol name="paperplane.fill" size={20} color={colors.primary} />
          </Pressable>
          <Pressable
            onPress={handleDelete}
            style={({ pressed }) => ({ padding: 8, opacity: pressed ? 0.6 : 1 })}
            hitSlop={8}
          >
            <IconSymbol name="trash.fill" size={20} color={colors.error} />
          </Pressable>
        </View>

        {/* Stats Row */}
        <View style={{ flexDirection: "row", paddingHorizontal: 20, paddingVertical: 16, gap: 12 }}>
          <StatBadge icon="⏱" label="Duration" value={formatDuration(workout.durationSeconds)} colors={colors} />
          <StatBadge icon="💪" label="Exercises" value={String(workout.exercises.length)} colors={colors} />
          {workout.totalVolumeKg > 0 && (
            <StatBadge icon="🏋️" label="Volume" value={formatVolume(workout.totalVolumeKg)} colors={colors} />
          )}
        </View>

        {/* Photos */}
        {workout.photoUris.length > 0 && (
          <View style={{ marginBottom: 20 }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginHorizontal: 20, marginBottom: 12, letterSpacing: 0.5 }}>
              PHOTOS
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}>
              {workout.photoUris.map((uri, i) => (
                <Pressable key={i} onPress={() => setSelectedPhoto(uri)} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
                  <Image source={{ uri }} style={{ width: 140, height: 140, borderRadius: 16 }} resizeMode="cover" />
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Notes */}
        {workout.notes ? (
          <View style={{
            marginHorizontal: 20,
            marginBottom: 20,
            backgroundColor: colors.surface,
            borderRadius: 16,
            padding: 16,
            borderWidth: 1,
            borderColor: colors.border,
          }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 8, letterSpacing: 0.5 }}>NOTES</Text>
            <Text style={{ fontSize: 15, color: colors.foreground, lineHeight: 22 }}>{workout.notes}</Text>
          </View>
        ) : null}

        {/* Exercises */}
        <View style={{ paddingHorizontal: 20 }}>
          <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 12, letterSpacing: 0.5 }}>EXERCISES</Text>
          {workout.exercises.length === 0 ? (
            <Text style={{ color: colors.muted, fontStyle: "italic" }}>No exercises logged</Text>
          ) : (
            workout.exercises.map((exercise) => (
              <View key={exercise.id} style={{
                backgroundColor: colors.surface,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: colors.border,
                marginBottom: 12,
                overflow: "hidden",
              }}>
                <View style={{
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  backgroundColor: `${colors.primary}10`,
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                }}>
                  <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground }}>{exercise.name}</Text>
                  <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>
                    {exercise.muscleGroup} · {exercise.sets.length} sets
                  </Text>
                </View>
                <View style={{ paddingHorizontal: 16 }}>
                  <View style={{ flexDirection: "row", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border }}>
                    <Text style={{ width: 36, fontSize: 11, fontWeight: "700", color: colors.muted }}>SET</Text>
                    <Text style={{ flex: 1, fontSize: 11, fontWeight: "700", color: colors.muted, textAlign: "center" }}>WEIGHT</Text>
                    <Text style={{ flex: 1, fontSize: 11, fontWeight: "700", color: colors.muted, textAlign: "center" }}>REPS</Text>
                    <Text style={{ width: 36, fontSize: 11, fontWeight: "700", color: colors.muted, textAlign: "center" }}>VOL</Text>
                  </View>
                  {exercise.sets.map((set, i) => (
                    <View key={set.id} style={{
                      flexDirection: "row",
                      alignItems: "center",
                      paddingVertical: 10,
                      borderBottomWidth: i < exercise.sets.length - 1 ? 1 : 0,
                      borderBottomColor: colors.border,
                      backgroundColor: set.completed ? `${colors.success}08` : "transparent",
                    }}>
                      <View style={{ width: 36, flexDirection: "row", alignItems: "center", gap: 4 }}>
                        <Text style={{ fontSize: 14, fontWeight: "700", color: colors.muted }}>{i + 1}</Text>
                        {set.completed && <Text style={{ fontSize: 10 }}>✓</Text>}
                      </View>
                      <Text style={{ flex: 1, fontSize: 15, fontWeight: "600", color: colors.foreground, textAlign: "center" }}>
                        {set.weight} {set.unit}
                      </Text>
                      <Text style={{ flex: 1, fontSize: 15, fontWeight: "600", color: colors.foreground, textAlign: "center" }}>
                        {set.reps}
                      </Text>
                      <Text style={{ width: 36, fontSize: 12, color: colors.muted, textAlign: "center" }}>
                        {set.weight * set.reps > 0 ? `${set.weight * set.reps}` : "-"}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Full-screen photo viewer */}
      {selectedPhoto && (
        <Modal transparent animationType="fade" visible>
          <Pressable
            style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.95)", alignItems: "center", justifyContent: "center" }}
            onPress={() => setSelectedPhoto(null)}
          >
            <Image source={{ uri: selectedPhoto }} style={{ width: "100%", height: "80%" }} resizeMode="contain" />
            <Pressable
              style={{
                position: "absolute",
                top: 60,
                right: 20,
                backgroundColor: "rgba(255,255,255,0.2)",
                borderRadius: 20,
                padding: 8,
              }}
              onPress={() => setSelectedPhoto(null)}
            >
              <IconSymbol name="xmark" size={20} color="#FFFFFF" />
            </Pressable>
          </Pressable>
        </Modal>
      )}
    </ScreenContainer>
  );
}

function StatBadge({
  icon,
  label,
  value,
  colors,
}: {
  icon: string;
  label: string;
  value: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={{
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 14,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
    }}>
      <Text style={{ fontSize: 22, marginBottom: 4 }}>{icon}</Text>
      <Text style={{ fontSize: 16, fontWeight: "800", color: colors.foreground }}>{value}</Text>
      <Text style={{ fontSize: 11, color: colors.muted, fontWeight: "600", marginTop: 2 }}>{label.toUpperCase()}</Text>
    </View>
  );
}
