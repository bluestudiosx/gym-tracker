import { useState, useMemo, useEffect } from "react";
import { ScrollView, Text, View, Dimensions, Pressable, TextInput, FlatList } from "react-native";
import { LineChart, BarChart } from "react-native-chart-kit";
import { router } from "expo-router";

import { ScreenContainer } from "@/components/screen-container";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { useWorkout } from "@/lib/workout-context";
import { formatVolume, formatDuration } from "@/lib/helpers";
import { getMeasurements, getPersonalRecords } from "@/lib/storage";
import { BodyMeasurement, PersonalRecord } from "@/lib/types";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const chartWidth = SCREEN_WIDTH - 40;

type Tab = "overview" | "exercises" | "calendar";
type TimeRange = "week" | "month" | "all";

// ─── Exercise Stat Type ──────────────────────────────────────────────────────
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

export default function GymStatsScreen() {
  const colors = useDynamicColors();
  const { workouts, stats } = useWorkout();
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [timeRange, setTimeRange] = useState<TimeRange>("all");
  const [measurements, setMeasurements] = useState<BodyMeasurement[]>([]);
  const [prs, setPrs] = useState<PersonalRecord[]>([]);
  const [exerciseSearch, setExerciseSearch] = useState("");
  const [selectedMuscle, setSelectedMuscle] = useState<string | null>(null);

  useEffect(() => {
    getMeasurements().then(setMeasurements);
    getPersonalRecords().then(setPrs);
  }, [workouts]);

  const allGymWorkouts = useMemo(
    () => workouts.filter((w) => w.type === "gym"),
    [workouts]
  );

  const gymWorkouts = useMemo(() => {
    const now = new Date();
    if (timeRange === "week") {
      const weekAgo = new Date(now);
      weekAgo.setDate(now.getDate() - 7);
      return allGymWorkouts.filter((w) => new Date(w.date) >= weekAgo);
    }
    if (timeRange === "month") {
      const monthAgo = new Date(now);
      monthAgo.setMonth(now.getMonth() - 1);
      return allGymWorkouts.filter((w) => new Date(w.date) >= monthAgo);
    }
    return allGymWorkouts;
  }, [allGymWorkouts, timeRange]);

  // ─── Overview Stats ────────────────────────────────────────────────────────
  const totalVolume = gymWorkouts.reduce((s, w) => s + (w.totalVolumeKg || 0), 0);
  const totalSets = gymWorkouts.reduce(
    (s, w) => s + w.exercises.reduce((es, e) => es + e.sets.filter((st) => st.completed).length, 0),
    0
  );
  const totalReps = gymWorkouts.reduce(
    (s, w) =>
      s + w.exercises.reduce((es, e) => es + e.sets.filter((st) => st.completed).reduce((rs, st) => rs + st.reps, 0), 0),
    0
  );
  const avgDuration =
    gymWorkouts.length > 0
      ? Math.round(gymWorkouts.reduce((s, w) => s + w.durationSeconds, 0) / gymWorkouts.length)
      : 0;
  const totalExercises = gymWorkouts.reduce((s, w) => s + w.exercises.length, 0);

  // Muscle group distribution
  const muscleGroups: Record<string, number> = {};
  gymWorkouts.forEach((w) =>
    w.exercises.forEach((e) => {
      muscleGroups[e.muscleGroup] = (muscleGroups[e.muscleGroup] || 0) + 1;
    })
  );
  const sortedMuscleGroups = Object.entries(muscleGroups).sort((a, b) => b[1] - a[1]);
  const totalMGCount = sortedMuscleGroups.reduce((s, [, c]) => s + c, 0);

  // Strength gains
  const strengthGains: { name: string; first: number; latest: number; gain: number }[] = [];
  const allGymSorted = [...allGymWorkouts].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const exerciseFirstLast: Record<string, { first: number; latest: number }> = {};
  allGymSorted.forEach((w) => {
    w.exercises.forEach((e) => {
      const maxW = Math.max(...e.sets.filter((s) => s.completed).map((s) => s.weight), 0);
      if (maxW <= 0) return;
      if (!exerciseFirstLast[e.name]) {
        exerciseFirstLast[e.name] = { first: maxW, latest: maxW };
      } else {
        exerciseFirstLast[e.name].latest = maxW;
      }
    });
  });
  Object.entries(exerciseFirstLast).forEach(([name, { first, latest }]) => {
    const gain = latest - first;
    if (gain !== 0) strengthGains.push({ name, first, latest, gain });
  });
  strengthGains.sort((a, b) => b.gain - a.gain);

  // Volume trend (last 12)
  const volumeTrend = gymWorkouts.slice(0, 12).reverse().map((w) => w.totalVolumeKg || 0);

  // Weekly frequency (last 8 weeks)
  const now = new Date();
  const weeklyData: number[] = [];
  for (let i = 7; i >= 0; i--) {
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - (now.getDay() + 7 * i));
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);
    weeklyData.push(
      workouts.filter((w) => {
        if (w.type !== "gym") return false;
        const d = new Date(w.date);
        return d >= weekStart && d < weekEnd;
      }).length
    );
  }

  // Body weight change
  const sortedMeasurements = [...measurements].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  const firstWeight = sortedMeasurements.length > 0 ? sortedMeasurements[0].weight : null;
  const latestWeight = sortedMeasurements.length > 0 ? sortedMeasurements[sortedMeasurements.length - 1].weight : null;
  const weightChange = firstWeight && latestWeight ? latestWeight - firstWeight : null;

  // Top exercises by volume
  const exerciseVolume: Record<string, number> = {};
  gymWorkouts.forEach((w) =>
    w.exercises.forEach((e) => {
      const vol = e.sets.filter((s) => s.completed).reduce((sum, s) => sum + s.weight * s.reps, 0);
      exerciseVolume[e.name] = (exerciseVolume[e.name] || 0) + vol;
    })
  );
  const topByVolume = Object.entries(exerciseVolume).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const gymPRs = prs.filter((pr) => pr.workoutType === "gym");

  // ─── Per-Exercise Stats ────────────────────────────────────────────────────
  const exerciseStats = useMemo(() => {
    const sorted = [...allGymWorkouts].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    const statsMap: Record<string, ExerciseStat> = {};
    sorted.forEach((w) => {
      w.exercises.forEach((e) => {
        const completedSets = e.sets.filter((s) => s.completed);
        if (completedSets.length === 0) return;
        const sessionVolume = completedSets.reduce((s, set) => s + set.weight * set.reps, 0);
        const sessionBestWeight = Math.max(...completedSets.map((s) => s.weight));
        const sessionBestReps = Math.max(...completedSets.map((s) => s.reps));
        const sessionAvgWeight = completedSets.reduce((s, set) => s + set.weight, 0) / completedSets.length;

        if (!statsMap[e.name]) {
          statsMap[e.name] = {
            name: e.name, muscleGroup: e.muscleGroup,
            totalVolume: sessionVolume, totalSets: completedSets.length,
            totalReps: completedSets.reduce((s, set) => s + set.reps, 0),
            bestWeight: sessionBestWeight, bestReps: sessionBestReps,
            sessionCount: 1, lastPerformed: w.date,
            avgWeight: sessionAvgWeight, firstWeight: sessionBestWeight,
            latestWeight: sessionBestWeight, strengthGain: 0,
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
          stat.avgWeight = (stat.avgWeight * (stat.sessionCount - 1) + sessionAvgWeight) / stat.sessionCount;
          stat.strengthGain = stat.latestWeight - stat.firstWeight;
        }
      });
    });
    return Object.values(statsMap).sort((a, b) => b.sessionCount - a.sessionCount);
  }, [allGymWorkouts]);

  const exerciseMuscleGroups = useMemo(() => {
    const groups = new Set(exerciseStats.map((e) => e.muscleGroup));
    return Array.from(groups).sort();
  }, [exerciseStats]);

  const filteredExercises = useMemo(() => {
    let result = exerciseStats;
    if (selectedMuscle) result = result.filter((e) => e.muscleGroup === selectedMuscle);
    if (exerciseSearch.trim()) {
      const q = exerciseSearch.toLowerCase();
      result = result.filter((e) => e.name.toLowerCase().includes(q) || e.muscleGroup.toLowerCase().includes(q));
    }
    return result;
  }, [exerciseStats, selectedMuscle, exerciseSearch]);

  // ─── Calendar Heatmap ──────────────────────────────────────────────────────
  const calendarData = useMemo(() => {
    const today = new Date();
    const days: { date: string; count: number; dayOfWeek: number }[] = [];
    for (let i = 89; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const count = allGymWorkouts.filter((w) => w.date.split("T")[0] === dateStr).length;
      days.push({ date: dateStr, count, dayOfWeek: d.getDay() });
    }
    return days;
  }, [allGymWorkouts]);

  const chartConfig = {
    backgroundColor: colors.surface,
    backgroundGradientFrom: colors.surface,
    backgroundGradientTo: colors.surface,
    color: () => colors.primary,
    strokeWidth: 2,
    propsForDots: { r: "4", fill: colors.primary },
    propsForLabels: { fontSize: 10, fill: colors.muted },
    propsForBackgroundLines: { stroke: colors.border },
  };

  // ─── Tab Selector ──────────────────────────────────────────────────────────
  const tabs: { key: Tab; label: string; icon: string }[] = [
    { key: "overview", label: "Overview", icon: "📊" },
    { key: "exercises", label: "Exercises", icon: "💪" },
    { key: "calendar", label: "Calendar", icon: "📅" },
  ];

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingTop: 16 }}>
        <Text style={{ fontSize: 32, fontWeight: "800", color: colors.foreground }}>
          Gym Stats
        </Text>
        <Text style={{ fontSize: 15, color: colors.muted, marginTop: 4, marginBottom: 16 }}>
          Your strength training analytics
        </Text>

        {/* Tab Bar */}
        <View style={{ flexDirection: "row", gap: 6, marginBottom: 16 }}>
          {tabs.map((tab) => (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              style={({ pressed }) => ({
                flex: 1,
                paddingVertical: 10,
                borderRadius: 12,
                backgroundColor: activeTab === tab.key ? colors.primary : colors.surface,
                borderWidth: 1,
                borderColor: activeTab === tab.key ? colors.primary : colors.border,
                alignItems: "center",
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Text style={{ fontSize: 13, fontWeight: "700", color: activeTab === tab.key ? "#FFFFFF" : colors.foreground }}>
                {tab.icon} {tab.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* OVERVIEW TAB */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {activeTab === "overview" && (
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Time Range Filter */}
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 20 }}>
            {(["week", "month", "all"] as const).map((r) => (
              <Pressable
                key={r}
                style={({ pressed }) => ({
                  paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20,
                  backgroundColor: timeRange === r ? colors.primary : colors.surface,
                  borderWidth: 1, borderColor: timeRange === r ? colors.primary : colors.border,
                  opacity: pressed ? 0.8 : 1,
                })}
                onPress={() => setTimeRange(r)}
              >
                <Text style={{ fontSize: 13, fontWeight: "600", color: timeRange === r ? "#FFFFFF" : colors.foreground }}>
                  {r === "week" ? "This Week" : r === "month" ? "This Month" : "All Time"}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Overview Cards */}
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 24 }}>
            <StatCard label="Workouts" value={gymWorkouts.length.toString()} icon="🏋️" colors={colors} />
            <StatCard label="Total Volume" value={formatVolume(totalVolume)} icon="⚖️" colors={colors} />
            <StatCard label="Total Sets" value={totalSets.toString()} icon="📋" colors={colors} />
            <StatCard label="Total Reps" value={totalReps.toLocaleString()} icon="🔄" colors={colors} />
            <StatCard label="Avg Duration" value={formatDuration(avgDuration)} icon="⏱️" colors={colors} />
            <StatCard label="Exercises" value={totalExercises.toString()} icon="💪" colors={colors} />
          </View>

          {/* Body Weight Change */}
          {weightChange !== null && (
            <View style={{ backgroundColor: colors.surface, borderRadius: 14, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: colors.border, flexDirection: "row", alignItems: "center" }}>
              <Text style={{ fontSize: 28, marginRight: 14 }}>⚖️</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground }}>Body Weight Change</Text>
                <Text style={{ fontSize: 13, color: colors.muted, marginTop: 2 }}>{firstWeight?.toFixed(1)} kg → {latestWeight?.toFixed(1)} kg</Text>
              </View>
              <View style={{ backgroundColor: weightChange >= 0 ? `${colors.success}20` : `${colors.error}20`, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 }}>
                <Text style={{ fontSize: 16, fontWeight: "800", color: weightChange >= 0 ? colors.success : colors.error }}>
                  {weightChange >= 0 ? "+" : ""}{weightChange.toFixed(1)} kg
                </Text>
              </View>
            </View>
          )}

          {/* Volume Trend Chart */}
          {volumeTrend.length > 1 && (
            <View style={{ marginBottom: 24 }}>
              <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>Volume Trend</Text>
              <View style={{ backgroundColor: colors.surface, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: colors.border }}>
                <LineChart
                  data={{ labels: volumeTrend.map(() => ""), datasets: [{ data: volumeTrend }] }}
                  width={chartWidth - 24} height={200} yAxisLabel="" yAxisSuffix="kg"
                  chartConfig={chartConfig} bezier style={{ borderRadius: 8 }}
                />
              </View>
            </View>
          )}

          {/* Weekly Frequency */}
          {weeklyData.some((d) => d > 0) && (
            <View style={{ marginBottom: 24 }}>
              <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>Weekly Frequency</Text>
              <View style={{ backgroundColor: colors.surface, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: colors.border }}>
                <BarChart
                  data={{ labels: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"], datasets: [{ data: weeklyData }] }}
                  width={chartWidth - 24} height={200} yAxisLabel="" yAxisSuffix=""
                  chartConfig={chartConfig} style={{ borderRadius: 8 }}
                />
              </View>
            </View>
          )}

          {/* Muscle Group Distribution */}
          {sortedMuscleGroups.length > 0 && (
            <View style={{ marginBottom: 24 }}>
              <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>Muscle Groups</Text>
              {sortedMuscleGroups.map(([group, count]) => {
                const pct = totalMGCount > 0 ? (count / totalMGCount) * 100 : 0;
                return (
                  <View key={group} style={{ backgroundColor: colors.surface, borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: colors.border }}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 8 }}>
                      <Text style={{ fontSize: 14, fontWeight: "600", color: colors.foreground }}>{group}</Text>
                      <Text style={{ fontSize: 13, color: colors.muted }}>{count} exercises ({pct.toFixed(0)}%)</Text>
                    </View>
                    <View style={{ height: 8, backgroundColor: `${colors.primary}20`, borderRadius: 4, overflow: "hidden" }}>
                      <View style={{ height: 8, width: `${pct}%` as any, backgroundColor: colors.primary, borderRadius: 4 }} />
                    </View>
                  </View>
                );
              })}
            </View>
          )}

          {/* Strength Gains */}
          {strengthGains.length > 0 && (
            <View style={{ marginBottom: 24 }}>
              <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>Strength Gains</Text>
              {strengthGains.slice(0, 8).map((sg) => (
                <View key={sg.name} style={{ backgroundColor: colors.surface, borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: colors.border, flexDirection: "row", alignItems: "center" }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: "600", color: colors.foreground }}>{sg.name}</Text>
                    <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>{sg.first} kg → {sg.latest} kg</Text>
                  </View>
                  <View style={{ backgroundColor: sg.gain > 0 ? `${colors.success}20` : `${colors.error}20`, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 }}>
                    <Text style={{ fontSize: 14, fontWeight: "800", color: sg.gain > 0 ? colors.success : colors.error }}>
                      {sg.gain > 0 ? "+" : ""}{sg.gain} kg
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Top Exercises */}
          {topByVolume.length > 0 && (
            <View style={{ marginBottom: 24 }}>
              <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>Top Exercises by Volume</Text>
              {topByVolume.map(([name, vol], idx) => (
                <View key={name} style={{ backgroundColor: colors.surface, borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderWidth: 1, borderColor: colors.border }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                    <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" }}>
                      <Text style={{ color: "#FFF", fontWeight: "800", fontSize: 12 }}>{idx + 1}</Text>
                    </View>
                    <Text style={{ fontSize: 14, fontWeight: "600", color: colors.foreground }}>{name}</Text>
                  </View>
                  <Text style={{ fontSize: 14, fontWeight: "700", color: colors.primary }}>{formatVolume(vol)}</Text>
                </View>
              ))}
            </View>
          )}

          {/* PRs */}
          {gymPRs.length > 0 && (
            <View style={{ marginBottom: 24 }}>
              <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>Personal Records</Text>
              {gymPRs.map((pr) => (
                <View key={pr.id} style={{ backgroundColor: `${colors.warning}10`, borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: `${colors.warning}30` }}>
                  <Text style={{ fontSize: 24, marginRight: 12 }}>🏆</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: "600", color: colors.foreground }}>{pr.exerciseName}</Text>
                    <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>{new Date(pr.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</Text>
                  </View>
                  <Text style={{ fontSize: 20, fontWeight: "800", color: colors.primary }}>{pr.value} {pr.unit}</Text>
                </View>
              ))}
            </View>
          )}

          {gymWorkouts.length === 0 && (
            <View style={{ alignItems: "center", paddingVertical: 60 }}>
              <Text style={{ fontSize: 48, marginBottom: 16 }}>🏋️</Text>
              <Text style={{ fontSize: 18, fontWeight: "700", color: colors.foreground, marginBottom: 8 }}>No Gym Data Yet</Text>
              <Text style={{ fontSize: 14, color: colors.muted, textAlign: "center" }}>Log gym workouts to see your stats!</Text>
            </View>
          )}
        </ScrollView>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* EXERCISES TAB */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {activeTab === "exercises" && (
        <View style={{ flex: 1, paddingHorizontal: 20 }}>
          {/* Search */}
          <View style={{ backgroundColor: colors.surface, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 12, borderWidth: 1, borderColor: colors.border, flexDirection: "row", alignItems: "center" }}>
            <Text style={{ fontSize: 16, marginRight: 8 }}>🔍</Text>
            <TextInput
              placeholder="Search exercises..."
              placeholderTextColor={colors.muted}
              value={exerciseSearch}
              onChangeText={setExerciseSearch}
              style={{ flex: 1, fontSize: 15, color: colors.foreground }}
              returnKeyType="done"
            />
          </View>

          {/* Muscle Group Filter */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12, maxHeight: 40 }} contentContainerStyle={{ gap: 8 }}>
            <Pressable
              onPress={() => setSelectedMuscle(null)}
              style={({ pressed }) => ({ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: selectedMuscle === null ? colors.primary : colors.surface, borderWidth: 1, borderColor: selectedMuscle === null ? colors.primary : colors.border, opacity: pressed ? 0.8 : 1 })}
            >
              <Text style={{ fontSize: 13, fontWeight: "600", color: selectedMuscle === null ? "#FFFFFF" : colors.foreground }}>All ({exerciseStats.length})</Text>
            </Pressable>
            {exerciseMuscleGroups.map((group) => {
              const count = exerciseStats.filter((e) => e.muscleGroup === group).length;
              return (
                <Pressable
                  key={group}
                  onPress={() => setSelectedMuscle(selectedMuscle === group ? null : group)}
                  style={({ pressed }) => ({ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: selectedMuscle === group ? colors.primary : colors.surface, borderWidth: 1, borderColor: selectedMuscle === group ? colors.primary : colors.border, opacity: pressed ? 0.8 : 1 })}
                >
                  <Text style={{ fontSize: 13, fontWeight: "600", color: selectedMuscle === group ? "#FFFFFF" : colors.foreground }}>{group} ({count})</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Exercise List */}
          {filteredExercises.length > 0 ? (
            <FlatList
              data={filteredExercises}
              keyExtractor={(item) => item.name}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 100 }}
              renderItem={({ item }) => {
                const daysSince = Math.floor((Date.now() - new Date(item.lastPerformed).getTime()) / (1000 * 60 * 60 * 24));
                const lastText = daysSince === 0 ? "Today" : daysSince === 1 ? "Yesterday" : `${daysSince}d ago`;
                return (
                  <Pressable
                    onPress={() => router.push({ pathname: "/(tabs)/exercise-detail" as any, params: { name: item.name, muscleGroup: item.muscleGroup } })}
                    style={({ pressed }) => ({ backgroundColor: colors.surface, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: colors.border, opacity: pressed ? 0.8 : 1 })}
                  >
                    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 17, fontWeight: "700", color: colors.foreground }}>{item.name}</Text>
                        <Text style={{ fontSize: 12, color: colors.primary, fontWeight: "600", marginTop: 2 }}>{item.muscleGroup}</Text>
                      </View>
                      <View style={{ alignItems: "flex-end" }}>
                        <Text style={{ fontSize: 11, color: colors.muted }}>{lastText}</Text>
                        <Text style={{ fontSize: 11, color: colors.muted, marginTop: 2 }}>{item.sessionCount} session{item.sessionCount !== 1 ? "s" : ""}</Text>
                      </View>
                    </View>
                    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                      <MiniStat label="Best" value={`${item.bestWeight} kg`} icon="🏋️" colors={colors} />
                      <MiniStat label="Volume" value={formatVolume(item.totalVolume)} icon="⚖️" colors={colors} />
                      <MiniStat label="Sets" value={`${item.totalSets}`} icon="📋" colors={colors} />
                    </View>
                    {item.strengthGain !== 0 && item.sessionCount > 1 && (
                      <View style={{ flexDirection: "row", alignItems: "center", marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border }}>
                        <Text style={{ fontSize: 12, color: colors.muted }}>{item.firstWeight} kg → {item.latestWeight} kg</Text>
                        <View style={{ marginLeft: 8, backgroundColor: item.strengthGain > 0 ? `${colors.success}20` : `${colors.error}20`, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 }}>
                          <Text style={{ fontSize: 12, fontWeight: "700", color: item.strengthGain > 0 ? colors.success : colors.error }}>
                            {item.strengthGain > 0 ? "+" : ""}{item.strengthGain} kg
                          </Text>
                        </View>
                      </View>
                    )}
                    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "flex-end", marginTop: 8 }}>
                      <Text style={{ fontSize: 11, color: colors.muted }}>Tap for details →</Text>
                    </View>
                  </Pressable>
                );
              }}
            />
          ) : (
            <View style={{ alignItems: "center", paddingVertical: 60 }}>
              <Text style={{ fontSize: 48, marginBottom: 16 }}>📊</Text>
              <Text style={{ fontSize: 18, fontWeight: "700", color: colors.foreground, marginBottom: 8 }}>
                {exerciseSearch || selectedMuscle ? "No Matching Exercises" : "No Exercise Data Yet"}
              </Text>
              <Text style={{ fontSize: 14, color: colors.muted, textAlign: "center" }}>
                {exerciseSearch || selectedMuscle ? "Try a different search or filter" : "Log gym workouts to see per-exercise stats!"}
              </Text>
            </View>
          )}
        </View>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* CALENDAR TAB */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {activeTab === "calendar" && (
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        >
          <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 4 }}>
            Last 90 Days
          </Text>
          <Text style={{ fontSize: 13, color: colors.muted, marginBottom: 16 }}>
            {allGymWorkouts.length} total gym workouts
          </Text>

          {/* Heatmap Grid */}
          <View style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: colors.border, marginBottom: 24 }}>
            {/* Day labels */}
            <View style={{ flexDirection: "row", marginBottom: 8 }}>
              <View style={{ width: 28 }} />
              {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                <Text key={i} style={{ flex: 1, fontSize: 11, fontWeight: "600", color: colors.muted, textAlign: "center" }}>{d}</Text>
              ))}
            </View>

            {/* Weeks */}
            {(() => {
              const weeks: typeof calendarData[] = [];
              let currentWeek: typeof calendarData = [];
              // Pad start
              if (calendarData.length > 0) {
                const firstDow = calendarData[0].dayOfWeek;
                for (let i = 0; i < firstDow; i++) {
                  currentWeek.push({ date: "", count: -1, dayOfWeek: i });
                }
              }
              calendarData.forEach((day) => {
                currentWeek.push(day);
                if (day.dayOfWeek === 6) {
                  weeks.push(currentWeek);
                  currentWeek = [];
                }
              });
              if (currentWeek.length > 0) weeks.push(currentWeek);

              return weeks.map((week, wIdx) => {
                const weekLabel = wIdx === 0 || wIdx === Math.floor(weeks.length / 2) || wIdx === weeks.length - 1
                  ? (() => {
                      const d = week.find((dd) => dd.date);
                      if (!d || !d.date) return "";
                      const dt = new Date(d.date);
                      return `${dt.getMonth() + 1}/${dt.getDate()}`;
                    })()
                  : "";
                return (
                  <View key={wIdx} style={{ flexDirection: "row", marginBottom: 3 }}>
                    <Text style={{ width: 28, fontSize: 9, color: colors.muted, textAlign: "right", paddingRight: 6, lineHeight: 18 }}>{weekLabel}</Text>
                    {week.map((day, dIdx) => (
                      <View key={dIdx} style={{ flex: 1, alignItems: "center" }}>
                        <View
                          style={{
                            width: 18,
                            height: 18,
                            borderRadius: 4,
                            backgroundColor:
                              day.count < 0 ? "transparent"
                              : day.count === 0 ? `${colors.muted}15`
                              : day.count === 1 ? `${colors.primary}50`
                              : `${colors.primary}FF`,
                          }}
                        />
                      </View>
                    ))}
                    {/* Pad end of week */}
                    {Array.from({ length: 7 - week.length }).map((_, pIdx) => (
                      <View key={`pad-${pIdx}`} style={{ flex: 1 }} />
                    ))}
                  </View>
                );
              });
            })()}

            {/* Legend */}
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", marginTop: 12, gap: 8 }}>
              <Text style={{ fontSize: 11, color: colors.muted }}>Less</Text>
              <View style={{ width: 14, height: 14, borderRadius: 3, backgroundColor: `${colors.muted}15` }} />
              <View style={{ width: 14, height: 14, borderRadius: 3, backgroundColor: `${colors.primary}30` }} />
              <View style={{ width: 14, height: 14, borderRadius: 3, backgroundColor: `${colors.primary}50` }} />
              <View style={{ width: 14, height: 14, borderRadius: 3, backgroundColor: `${colors.primary}80` }} />
              <View style={{ width: 14, height: 14, borderRadius: 3, backgroundColor: colors.primary }} />
              <Text style={{ fontSize: 11, color: colors.muted }}>More</Text>
            </View>
          </View>

          {/* Monthly Summary */}
          <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>Monthly Breakdown</Text>
          {(() => {
            const monthMap: Record<string, number> = {};
            allGymWorkouts.forEach((w) => {
              const d = new Date(w.date);
              const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
              monthMap[key] = (monthMap[key] || 0) + 1;
            });
            const months = Object.entries(monthMap).sort((a, b) => b[0].localeCompare(a[0]));
            if (months.length === 0) {
              return (
                <View style={{ alignItems: "center", paddingVertical: 40 }}>
                  <Text style={{ fontSize: 14, color: colors.muted }}>No workouts logged yet</Text>
                </View>
              );
            }
            return months.map(([month, count]) => {
              const [y, m] = month.split("-");
              const label = new Date(parseInt(y), parseInt(m) - 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
              return (
                <View key={month} style={{ backgroundColor: colors.surface, borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderWidth: 1, borderColor: colors.border }}>
                  <Text style={{ fontSize: 14, fontWeight: "600", color: colors.foreground }}>{label}</Text>
                  <View style={{ backgroundColor: `${colors.primary}20`, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 4 }}>
                    <Text style={{ fontSize: 14, fontWeight: "800", color: colors.primary }}>{count} workout{count !== 1 ? "s" : ""}</Text>
                  </View>
                </View>
              );
            });
          })()}
        </ScrollView>
      )}
    </ScreenContainer>
  );
}

// ─── Shared Components ─────────────────────────────────────────────────────
function StatCard({ label, value, icon, colors }: { label: string; value: string; icon: string; colors: any }) {
  return (
    <View style={{ width: (SCREEN_WIDTH - 60) / 3, backgroundColor: colors.surface, borderRadius: 12, padding: 12, alignItems: "center", borderWidth: 1, borderColor: colors.border }}>
      <Text style={{ fontSize: 22, marginBottom: 4 }}>{icon}</Text>
      <Text style={{ fontSize: 18, fontWeight: "800", color: colors.foreground, marginBottom: 2 }}>{value}</Text>
      <Text style={{ fontSize: 10, color: colors.muted, fontWeight: "600", textAlign: "center" }}>{label}</Text>
    </View>
  );
}

function MiniStat({ label, value, icon, colors }: { label: string; value: string; icon: string; colors: any }) {
  return (
    <View style={{ width: (SCREEN_WIDTH - 80) / 3, backgroundColor: `${colors.primary}08`, borderRadius: 10, padding: 10, alignItems: "center" }}>
      <Text style={{ fontSize: 14, marginBottom: 2 }}>{icon}</Text>
      <Text style={{ fontSize: 14, fontWeight: "800", color: colors.foreground }}>{value}</Text>
      <Text style={{ fontSize: 9, color: colors.muted, fontWeight: "600", textAlign: "center" }}>{label}</Text>
    </View>
  );
}
