import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { useWorkout } from "@/lib/workout-context";
import { formatDate, formatDuration, formatVolume, getGreeting, getStreakMessage } from "@/lib/helpers";
import { Workout } from "@/lib/types";
import { MedalEarnedModal } from "@/components/medal-earned-modal";

export default function HomeScreen() {
  const colors = useDynamicColors();
  const { workouts, stats, newlyEarnedMedals, clearNewlyEarned, loading } = useWorkout();

  const recentWorkouts = workouts.slice(0, 5);

  function handleStartWorkout() {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/workout/new" as never);
  }

  function handleWorkoutPress(id: string) {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/workout/${id}` as never);
  }

  const s = StyleSheet.create({
    streakCard: {
      borderRadius: 20,
      padding: 20,
      marginBottom: 16,
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.primary,
    },
    statCard: {
      flex: 1,
      borderRadius: 16,
      padding: 14,
      alignItems: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    workoutCard: {
      borderRadius: 16,
      padding: 16,
      marginBottom: 10,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: "row",
      alignItems: "center",
    },
    startBtn: {
      borderRadius: 18,
      paddingVertical: 18,
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
      gap: 8,
      backgroundColor: colors.primary,
      marginTop: 8,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.35,
      shadowRadius: 12,
      elevation: 8,
    },
  });

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={{ marginBottom: 24 }}>
          <Text style={{ fontSize: 14, color: colors.muted, fontWeight: "500" }}>
            {getGreeting()}, Champ! 👋
          </Text>
          <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground, marginTop: 2 }}>
            AthleteLog
          </Text>
        </View>

        {/* Streak Card */}
        <View style={s.streakCard}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, color: "rgba(255,255,255,0.8)", fontWeight: "600", marginBottom: 4 }}>
              CURRENT STREAK
            </Text>
            <Text style={{ fontSize: 42, fontWeight: "900", color: "#FFFFFF", lineHeight: 48 }}>
              {stats.currentStreak}
              <Text style={{ fontSize: 22, fontWeight: "600" }}> days</Text>
            </Text>
            <Text style={{ fontSize: 13, color: "rgba(255,255,255,0.85)", marginTop: 4 }}>
              {getStreakMessage(stats.currentStreak)}
            </Text>
          </View>
          <Text style={{ fontSize: 56 }}>🔥</Text>
        </View>

        {/* Stats Row */}
        <View style={{ flexDirection: "row", gap: 10, marginBottom: 24 }}>
          <View style={s.statCard}>
            <Text style={{ fontSize: 24, fontWeight: "800", color: colors.foreground }}>
              {stats.totalWorkouts}
            </Text>
            <Text style={{ fontSize: 11, color: colors.muted, fontWeight: "600", marginTop: 2 }}>
              TOTAL
            </Text>
          </View>
          <View style={s.statCard}>
            <Text style={{ fontSize: 24, fontWeight: "800", color: colors.foreground }}>
              {stats.workoutsThisWeek}
            </Text>
            <Text style={{ fontSize: 11, color: colors.muted, fontWeight: "600", marginTop: 2 }}>
              THIS WEEK
            </Text>
          </View>
          <View style={s.statCard}>
            <Text style={{ fontSize: 24, fontWeight: "800", color: colors.foreground }} numberOfLines={1}>
              {formatVolume(stats.totalVolumeKg)}
            </Text>
            <Text style={{ fontSize: 11, color: colors.muted, fontWeight: "600", marginTop: 2 }}>
              VOLUME
            </Text>
          </View>
        </View>

        {/* Start Workout Button */}
        <Pressable
          style={({ pressed }) => [s.startBtn, pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] }]}
          onPress={handleStartWorkout}
        >
          <IconSymbol name="dumbbell.fill" size={22} color="#FFFFFF" />
          <Text style={{ fontSize: 17, fontWeight: "700", color: "#FFFFFF" }}>
            Start New Workout
          </Text>
        </Pressable>

        {/* Recent Workouts */}
        <View style={{ marginTop: 28 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <Text style={{ fontSize: 18, fontWeight: "700", color: colors.foreground }}>
              Recent Workouts
            </Text>
            {workouts.length > 0 && (
              <Pressable onPress={() => router.push("/(tabs)/history" as never)}>
                <Text style={{ fontSize: 14, color: colors.primary, fontWeight: "600" }}>See All</Text>
              </Pressable>
            )}
          </View>

          {loading ? (
            <View style={{ alignItems: "center", paddingVertical: 32 }}>
              <Text style={{ color: colors.muted }}>Loading...</Text>
            </View>
          ) : recentWorkouts.length === 0 ? (
            <View style={{
              alignItems: "center",
              paddingVertical: 40,
              borderRadius: 20,
              borderWidth: 2,
              borderColor: colors.border,
              borderStyle: "dashed",
            }}>
              <Text style={{ fontSize: 40, marginBottom: 12 }}>🏋️</Text>
              <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 6 }}>
                No workouts yet
              </Text>
              <Text style={{ fontSize: 14, color: colors.muted, textAlign: "center", paddingHorizontal: 20 }}>
                Start your first workout and begin your fitness journey!
              </Text>
            </View>
          ) : (
            recentWorkouts.map((workout) => (
              <WorkoutCard
                key={workout.id}
                workout={workout}
                colors={colors}
                style={s.workoutCard}
                onPress={() => handleWorkoutPress(workout.id)}
              />
            ))
          )}
        </View>
      </ScrollView>

      {/* Medal Earned Modal */}
      {newlyEarnedMedals.length > 0 && (
        <MedalEarnedModal
          medals={newlyEarnedMedals}
          onClose={clearNewlyEarned}
        />
      )}
    </ScreenContainer>
  );
}

function WorkoutCard({
  workout,
  colors,
  style,
  onPress,
}: {
  workout: Workout;
  colors: ReturnType<typeof useDynamicColors>;
  style: object;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [style, pressed && { opacity: 0.75 }]}
      onPress={onPress}
    >
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground, marginBottom: 4 }}>
          {workout.name || "Workout"}
        </Text>
        <View style={{ flexDirection: "row", gap: 12 }}>
          <Text style={{ fontSize: 12, color: colors.muted }}>
            📅 {formatDate(workout.date)}
          </Text>
          <Text style={{ fontSize: 12, color: colors.muted }}>
            ⏱ {formatDuration(workout.durationSeconds)}
          </Text>
          <Text style={{ fontSize: 12, color: colors.muted }}>
            💪 {workout.exercises.length} exercises
          </Text>
        </View>
        {workout.totalVolumeKg > 0 && (
          <Text style={{ fontSize: 12, color: colors.primary, fontWeight: "600", marginTop: 4 }}>
            {formatVolume(workout.totalVolumeKg)} lifted
          </Text>
        )}
      </View>
      <IconSymbol name="chevron.right" size={18} color={colors.muted} />
    </Pressable>
  );
}
