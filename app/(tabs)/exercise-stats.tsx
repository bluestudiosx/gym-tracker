import { useState, useMemo } from "react";
import { ScrollView, Text, View, Pressable, TextInput, FlatList, Dimensions } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { useWorkout } from "@/lib/workout-context";
import { formatVolume } from "@/lib/helpers";
import { router } from "expo-router";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface ExerciseStat {
  name: string;
  muscleGroup: string;
  totalVolume: number;
  totalSets: number;
  totalReps: number;
  bestWeight: number;
  bestReps: number;
  sessionCount: number;
  lastPerformed: string;
  avgWeight: number;
  firstWeight: number;
  latestWeight: number;
  strengthGain: number;
}

export default function ExerciseStatsScreen() {
  const colors = useDynamicColors();
  const { workouts } = useWorkout();
  const [search, setSearch] = useState("");
  const [selectedMuscle, setSelectedMuscle] = useState<string | null>(null);

  const exerciseStats = useMemo(() => {
    const gymWorkouts = workouts.filter((w) => w.type === "gym");
    const statsMap: Record<string, ExerciseStat> = {};

    // Sort workouts by date ascending for first/latest tracking
    const sorted = [...gymWorkouts].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    sorted.forEach((w) => {
      w.exercises.forEach((e) => {
        const completedSets = e.sets.filter((s) => s.completed);
        if (completedSets.length === 0) return;

        const sessionVolume = completedSets.reduce((s, set) => s + set.weight * set.reps, 0);
        const sessionBestWeight = Math.max(...completedSets.map((s) => s.weight));
        const sessionBestReps = Math.max(...completedSets.map((s) => s.reps));
        const sessionAvgWeight =
          completedSets.reduce((s, set) => s + set.weight, 0) / completedSets.length;

        if (!statsMap[e.name]) {
          statsMap[e.name] = {
            name: e.name,
            muscleGroup: e.muscleGroup,
            totalVolume: sessionVolume,
            totalSets: completedSets.length,
            totalReps: completedSets.reduce((s, set) => s + set.reps, 0),
            bestWeight: sessionBestWeight,
            bestReps: sessionBestReps,
            sessionCount: 1,
            lastPerformed: w.date,
            avgWeight: sessionAvgWeight,
            firstWeight: sessionBestWeight,
            latestWeight: sessionBestWeight,
            strengthGain: 0,
          };
        } else {
          const stat = statsMap[e.name];
          stat.totalVolume += sessionVolume;
          stat.totalSets += completedSets.length;
          stat.totalReps += completedSets.reduce((s, set) => s + set.reps, 0);
          stat.bestWeight = Math.max(stat.bestWeight, sessionBestWeight);
          stat.bestReps = Math.max(stat.bestReps, sessionBestReps);
          stat.sessionCount += 1;
          stat.lastPerformed = w.date;
          stat.latestWeight = sessionBestWeight;
          stat.avgWeight =
            (stat.avgWeight * (stat.sessionCount - 1) + sessionAvgWeight) / stat.sessionCount;
          stat.strengthGain = stat.latestWeight - stat.firstWeight;
        }
      });
    });

    return Object.values(statsMap).sort((a, b) => b.sessionCount - a.sessionCount);
  }, [workouts]);

  // Get unique muscle groups from completed exercises
  const muscleGroups = useMemo(() => {
    const groups = new Set(exerciseStats.map((e) => e.muscleGroup));
    return Array.from(groups).sort();
  }, [exerciseStats]);

  // Filter exercises
  const filtered = useMemo(() => {
    let result = exerciseStats;
    if (selectedMuscle) {
      result = result.filter((e) => e.muscleGroup === selectedMuscle);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (e) => e.name.toLowerCase().includes(q) || e.muscleGroup.toLowerCase().includes(q)
      );
    }
    return result;
  }, [exerciseStats, selectedMuscle, search]);

  const renderExerciseCard = ({ item }: { item: ExerciseStat }) => {
    const daysSinceLast = Math.floor(
      (Date.now() - new Date(item.lastPerformed).getTime()) / (1000 * 60 * 60 * 24)
    );
    const lastPerformedText =
      daysSinceLast === 0
        ? "Today"
        : daysSinceLast === 1
        ? "Yesterday"
        : `${daysSinceLast}d ago`;

    return (
      <Pressable
        onPress={() =>
          router.push({
            pathname: "/(tabs)/exercise-detail" as any,
            params: { name: item.name, muscleGroup: item.muscleGroup },
          })
        }
        style={({ pressed }) => ({
          backgroundColor: colors.surface,
          borderRadius: 16,
          padding: 16,
          marginBottom: 12,
          borderWidth: 1,
          borderColor: colors.border,
          opacity: pressed ? 0.8 : 1,
        })}
      >
        {/* Header */}
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 17, fontWeight: "700", color: colors.foreground }}>
              {item.name}
            </Text>
            <Text style={{ fontSize: 12, color: colors.primary, fontWeight: "600", marginTop: 2 }}>
              {item.muscleGroup}
            </Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ fontSize: 11, color: colors.muted }}>{lastPerformedText}</Text>
            <Text style={{ fontSize: 11, color: colors.muted, marginTop: 2 }}>
              {item.sessionCount} session{item.sessionCount !== 1 ? "s" : ""}
            </Text>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          <MiniStat label="Best Weight" value={`${item.bestWeight} kg`} icon="🏋️" colors={colors} />
          <MiniStat label="Best Reps" value={`${item.bestReps}`} icon="🔄" colors={colors} />
          <MiniStat label="Total Volume" value={formatVolume(item.totalVolume)} icon="⚖️" colors={colors} />
          <MiniStat label="Total Sets" value={`${item.totalSets}`} icon="📋" colors={colors} />
          <MiniStat label="Total Reps" value={`${item.totalReps}`} icon="💪" colors={colors} />
          <MiniStat
            label="Avg Weight"
            value={`${item.avgWeight.toFixed(1)} kg`}
            icon="📊"
            colors={colors}
          />
        </View>

        {/* Strength Gain Indicator */}
        {item.strengthGain !== 0 && item.sessionCount > 1 && (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginTop: 12,
              paddingTop: 12,
              borderTopWidth: 1,
              borderTopColor: colors.border,
            }}
          >
            <Text style={{ fontSize: 12, color: colors.muted }}>
              Strength: {item.firstWeight} kg → {item.latestWeight} kg
            </Text>
            <View
              style={{
                marginLeft: 8,
                backgroundColor:
                  item.strengthGain > 0 ? `${colors.success}20` : `${colors.error}20`,
                borderRadius: 8,
                paddingHorizontal: 8,
                paddingVertical: 2,
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "700",
                  color: item.strengthGain > 0 ? colors.success : colors.error,
                }}
              >
                {item.strengthGain > 0 ? "+" : ""}
                {item.strengthGain} kg
              </Text>
            </View>
          </View>
        )}

        {/* Tap hint */}
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "flex-end", marginTop: 8 }}>
          <Text style={{ fontSize: 11, color: colors.muted }}>Tap for details →</Text>
        </View>
      </Pressable>
    );
  };

  return (
    <ScreenContainer>
      <View style={{ flex: 1, paddingHorizontal: 20 }}>
        {/* Header */}
        <Text
          style={{
            fontSize: 32,
            fontWeight: "800",
            color: colors.foreground,
            marginTop: 16,
          }}
        >
          Exercise Stats
        </Text>
        <Text style={{ fontSize: 15, color: colors.muted, marginTop: 4, marginBottom: 16 }}>
          Stats for every exercise you've completed
        </Text>

        {/* Search */}
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: 12,
            paddingHorizontal: 14,
            paddingVertical: 10,
            marginBottom: 12,
            borderWidth: 1,
            borderColor: colors.border,
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Text style={{ fontSize: 16, marginRight: 8 }}>🔍</Text>
          <TextInput
            placeholder="Search exercises..."
            placeholderTextColor={colors.muted}
            value={search}
            onChangeText={setSearch}
            style={{ flex: 1, fontSize: 15, color: colors.foreground }}
            returnKeyType="done"
          />
        </View>

        {/* Muscle Group Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginBottom: 16, maxHeight: 40 }}
          contentContainerStyle={{ gap: 8 }}
        >
          <Pressable
            onPress={() => setSelectedMuscle(null)}
            style={({ pressed }) => ({
              paddingHorizontal: 14,
              paddingVertical: 8,
              borderRadius: 20,
              backgroundColor: selectedMuscle === null ? colors.primary : colors.surface,
              borderWidth: 1,
              borderColor: selectedMuscle === null ? colors.primary : colors.border,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: "600",
                color: selectedMuscle === null ? "#FFFFFF" : colors.foreground,
              }}
            >
              All ({exerciseStats.length})
            </Text>
          </Pressable>
          {muscleGroups.map((group) => {
            const count = exerciseStats.filter((e) => e.muscleGroup === group).length;
            return (
              <Pressable
                key={group}
                onPress={() => setSelectedMuscle(selectedMuscle === group ? null : group)}
                style={({ pressed }) => ({
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderRadius: 20,
                  backgroundColor: selectedMuscle === group ? colors.primary : colors.surface,
                  borderWidth: 1,
                  borderColor: selectedMuscle === group ? colors.primary : colors.border,
                  opacity: pressed ? 0.8 : 1,
                })}
              >
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: "600",
                    color: selectedMuscle === group ? "#FFFFFF" : colors.foreground,
                  }}
                >
                  {group} ({count})
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Exercise List */}
        {filtered.length > 0 ? (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.name}
            renderItem={renderExerciseCard}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
          />
        ) : (
          <View style={{ alignItems: "center", justifyContent: "center", paddingVertical: 60 }}>
            <Text style={{ fontSize: 48, marginBottom: 16 }}>📊</Text>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "700",
                color: colors.foreground,
                marginBottom: 8,
              }}
            >
              {search || selectedMuscle ? "No Matching Exercises" : "No Exercise Data Yet"}
            </Text>
            <Text style={{ fontSize: 14, color: colors.muted, textAlign: "center" }}>
              {search || selectedMuscle
                ? "Try a different search or filter"
                : "Log gym workouts to see per-exercise stats!"}
            </Text>
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}

function MiniStat({
  label,
  value,
  icon,
  colors,
}: {
  label: string;
  value: string;
  icon: string;
  colors: any;
}) {
  return (
    <View
      style={{
        width: (SCREEN_WIDTH - 80) / 3,
        backgroundColor: `${colors.primary}08`,
        borderRadius: 10,
        padding: 10,
        alignItems: "center",
      }}
    >
      <Text style={{ fontSize: 14, marginBottom: 2 }}>{icon}</Text>
      <Text style={{ fontSize: 14, fontWeight: "800", color: colors.foreground }}>{value}</Text>
      <Text style={{ fontSize: 9, color: colors.muted, fontWeight: "600", textAlign: "center" }}>
        {label}
      </Text>
    </View>
  );
}
