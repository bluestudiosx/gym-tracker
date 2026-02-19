import { useState, useMemo, useEffect } from "react";
import { ScrollView, Text, View, Dimensions, Pressable } from "react-native";
import { LineChart, BarChart } from "react-native-chart-kit";

import { ScreenContainer } from "@/components/screen-container";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { useWorkout } from "@/lib/workout-context";
import { formatDuration } from "@/lib/helpers";
import { getPersonalRecords } from "@/lib/storage";
import { PersonalRecord } from "@/lib/types";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const chartWidth = SCREEN_WIDTH - 40;

type TimeRange = "week" | "month" | "all";

export default function RunningStatsScreen() {
  const colors = useDynamicColors();
  const { workouts } = useWorkout();
  const [timeRange, setTimeRange] = useState<TimeRange>("all");
  const [prs, setPrs] = useState<PersonalRecord[]>([]);

  useEffect(() => {
    getPersonalRecords().then(setPrs);
  }, [workouts]);

  const runWorkouts = useMemo(() => {
    const filtered = workouts.filter((w) => w.type === "running");
    const now = new Date();
    if (timeRange === "week") {
      const weekAgo = new Date(now);
      weekAgo.setDate(now.getDate() - 7);
      return filtered.filter((w) => new Date(w.date) >= weekAgo);
    }
    if (timeRange === "month") {
      const monthAgo = new Date(now);
      monthAgo.setMonth(now.getMonth() - 1);
      return filtered.filter((w) => new Date(w.date) >= monthAgo);
    }
    return filtered;
  }, [workouts, timeRange]);

  // ─── Computed Stats ──────────────────────────────────────────────────────
  const totalDistance = runWorkouts.reduce((s, w) => s + (w.distance || 0), 0);
  const totalDuration = runWorkouts.reduce((s, w) => s + w.durationSeconds, 0);
  const avgPace =
    runWorkouts.length > 0
      ? runWorkouts.reduce((s, w) => s + (w.avgPace || 0), 0) / runWorkouts.filter((w) => w.avgPace).length || 0
      : 0;
  const avgDistance =
    runWorkouts.length > 0 ? totalDistance / runWorkouts.length : 0;
  const avgDuration =
    runWorkouts.length > 0
      ? Math.round(totalDuration / runWorkouts.length)
      : 0;
  const longestRun = runWorkouts.reduce((max, w) => Math.max(max, w.distance || 0), 0);
  const fastestPace = runWorkouts.reduce(
    (min, w) => (w.avgPace && w.avgPace > 0 ? Math.min(min, w.avgPace) : min),
    Infinity
  );
  const totalCalories = runWorkouts.reduce((s, w) => {
    // Rough estimate: ~60 cal per km
    return s + (w.distance || 0) * 60;
  }, 0);

  // Distance trend (last 12 runs)
  const distanceTrend = runWorkouts
    .slice(0, 12)
    .reverse()
    .map((w) => w.distance || 0);

  // Pace trend (last 12 runs)
  const paceTrend = runWorkouts
    .slice(0, 12)
    .reverse()
    .map((w) => w.avgPace || 0)
    .filter((p) => p > 0);

  // Weekly frequency (last 8 weeks)
  const now = new Date();
  const weeklyData: number[] = [];
  const weeklyDistance: number[] = [];
  for (let i = 7; i >= 0; i--) {
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - (now.getDay() + 7 * i));
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);
    const weekRuns = workouts.filter((w) => {
      if (w.type !== "running") return false;
      const d = new Date(w.date);
      return d >= weekStart && d < weekEnd;
    });
    weeklyData.push(weekRuns.length);
    weeklyDistance.push(weekRuns.reduce((s, w) => s + (w.distance || 0), 0));
  }

  // Running PRs
  const runPRs = prs.filter((pr) => pr.workoutType === "running");

  // Pace improvement: compare first vs latest
  const allRunsSorted = workouts
    .filter((w) => w.type === "running" && w.avgPace && w.avgPace > 0)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const firstPace = allRunsSorted.length > 0 ? allRunsSorted[0].avgPace : null;
  const latestPace = allRunsSorted.length > 0 ? allRunsSorted[allRunsSorted.length - 1].avgPace : null;
  const paceImprovement = firstPace && latestPace ? firstPace - latestPace : null;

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

  const formatPace = (pace: number) => {
    const mins = Math.floor(pace);
    const secs = Math.round((pace - mins) * 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 16, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text style={{ fontSize: 32, fontWeight: "800", color: colors.foreground }}>
          Running Stats
        </Text>
        <Text style={{ fontSize: 15, color: colors.muted, marginTop: 4, marginBottom: 16 }}>
          Your running performance analytics
        </Text>

        {/* Time Range Filter */}
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 20 }}>
          {(["week", "month", "all"] as const).map((r) => (
            <Pressable
              key={r}
              style={({ pressed }) => ({
                paddingHorizontal: 16,
                paddingVertical: 10,
                borderRadius: 20,
                backgroundColor: timeRange === r ? colors.primary : colors.surface,
                borderWidth: 1,
                borderColor: timeRange === r ? colors.primary : colors.border,
                opacity: pressed ? 0.8 : 1,
              })}
              onPress={() => setTimeRange(r)}
            >
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "600",
                  color: timeRange === r ? "#FFFFFF" : colors.foreground,
                }}
              >
                {r === "week" ? "This Week" : r === "month" ? "This Month" : "All Time"}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Overview Cards */}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 24 }}>
          <StatCard label="Total Runs" value={runWorkouts.length.toString()} icon="🏃" colors={colors} />
          <StatCard label="Total Distance" value={`${totalDistance.toFixed(1)} km`} icon="📏" colors={colors} />
          <StatCard label="Total Time" value={formatDuration(totalDuration)} icon="⏱️" colors={colors} />
          <StatCard
            label="Avg Pace"
            value={avgPace > 0 ? `${formatPace(avgPace)}/km` : "—"}
            icon="⚡"
            colors={colors}
          />
          <StatCard label="Avg Distance" value={`${avgDistance.toFixed(1)} km`} icon="📊" colors={colors} />
          <StatCard label="Est. Calories" value={`${Math.round(totalCalories)}`} icon="🔥" colors={colors} />
        </View>

        {/* Pace Improvement */}
        {paceImprovement !== null && paceImprovement !== 0 && (
          <View
            style={{
              backgroundColor: colors.surface,
              borderRadius: 14,
              padding: 16,
              marginBottom: 20,
              borderWidth: 1,
              borderColor: colors.border,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 28, marginRight: 14 }}>⚡</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground }}>
                Pace Improvement
              </Text>
              <Text style={{ fontSize: 13, color: colors.muted, marginTop: 2 }}>
                {firstPace ? formatPace(firstPace) : "—"}/km → {latestPace ? formatPace(latestPace) : "—"}/km
              </Text>
            </View>
            <View
              style={{
                backgroundColor: paceImprovement > 0 ? `${colors.success}20` : `${colors.error}20`,
                borderRadius: 10,
                paddingHorizontal: 12,
                paddingVertical: 6,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "800",
                  color: paceImprovement > 0 ? colors.success : colors.error,
                }}
              >
                {paceImprovement > 0 ? "−" : "+"}
                {formatPace(Math.abs(paceImprovement))}/km
              </Text>
            </View>
          </View>
        )}

        {/* Highlight Cards */}
        <View style={{ flexDirection: "row", gap: 10, marginBottom: 24 }}>
          <View
            style={{
              flex: 1,
              backgroundColor: `${colors.primary}10`,
              borderRadius: 14,
              padding: 16,
              borderWidth: 1,
              borderColor: `${colors.primary}30`,
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 28, marginBottom: 6 }}>🏅</Text>
            <Text style={{ fontSize: 20, fontWeight: "800", color: colors.primary }}>
              {longestRun > 0 ? `${longestRun.toFixed(1)} km` : "—"}
            </Text>
            <Text style={{ fontSize: 11, color: colors.muted, fontWeight: "600", marginTop: 2 }}>
              Longest Run
            </Text>
          </View>
          <View
            style={{
              flex: 1,
              backgroundColor: `${colors.success}10`,
              borderRadius: 14,
              padding: 16,
              borderWidth: 1,
              borderColor: `${colors.success}30`,
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 28, marginBottom: 6 }}>⚡</Text>
            <Text style={{ fontSize: 20, fontWeight: "800", color: colors.success }}>
              {fastestPace < Infinity ? `${formatPace(fastestPace)}/km` : "—"}
            </Text>
            <Text style={{ fontSize: 11, color: colors.muted, fontWeight: "600", marginTop: 2 }}>
              Fastest Pace
            </Text>
          </View>
        </View>

        {/* Distance Trend Chart */}
        {distanceTrend.length > 1 && (
          <View style={{ marginBottom: 24 }}>
            <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
              Distance Trend
            </Text>
            <View
              style={{
                backgroundColor: colors.surface,
                borderRadius: 12,
                padding: 12,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <LineChart
                data={{
                  labels: distanceTrend.map((_, i) => (i % 2 === 0 ? `${i + 1}` : "")),
                  datasets: [{ data: distanceTrend.length > 0 ? distanceTrend : [0] }],
                }}
                width={chartWidth - 24}
                height={200}
                yAxisLabel=""
                yAxisSuffix="km"
                chartConfig={chartConfig}
                bezier
                style={{ borderRadius: 8 }}
              />
            </View>
          </View>
        )}

        {/* Pace Trend Chart */}
        {paceTrend.length > 1 && (
          <View style={{ marginBottom: 24 }}>
            <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
              Pace Trend (lower is better)
            </Text>
            <View
              style={{
                backgroundColor: colors.surface,
                borderRadius: 12,
                padding: 12,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <LineChart
                data={{
                  labels: paceTrend.map((_, i) => (i % 2 === 0 ? `${i + 1}` : "")),
                  datasets: [{ data: paceTrend }],
                }}
                width={chartWidth - 24}
                height={200}
                yAxisLabel=""
                yAxisSuffix="m"
                chartConfig={{
                  ...chartConfig,
                  color: () => colors.success,
                  propsForDots: { r: "4", fill: colors.success },
                }}
                bezier
                style={{ borderRadius: 8 }}
              />
            </View>
          </View>
        )}

        {/* Weekly Runs */}
        {weeklyData.some((d) => d > 0) && (
          <View style={{ marginBottom: 24 }}>
            <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
              Weekly Runs
            </Text>
            <View
              style={{
                backgroundColor: colors.surface,
                borderRadius: 12,
                padding: 12,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <BarChart
                data={{
                  labels: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"],
                  datasets: [{ data: weeklyData }],
                }}
                width={chartWidth - 24}
                height={200}
                yAxisLabel=""
                yAxisSuffix=""
                chartConfig={chartConfig}
                style={{ borderRadius: 8 }}
              />
            </View>
          </View>
        )}

        {/* Weekly Distance */}
        {weeklyDistance.some((d) => d > 0) && (
          <View style={{ marginBottom: 24 }}>
            <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
              Weekly Distance
            </Text>
            <View
              style={{
                backgroundColor: colors.surface,
                borderRadius: 12,
                padding: 12,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <BarChart
                data={{
                  labels: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"],
                  datasets: [{ data: weeklyDistance.map((d) => Math.round(d * 10) / 10) }],
                }}
                width={chartWidth - 24}
                height={200}
                yAxisLabel=""
                yAxisSuffix="km"
                chartConfig={{
                  ...chartConfig,
                  color: () => colors.success,
                }}
                style={{ borderRadius: 8 }}
              />
            </View>
          </View>
        )}

        {/* Running PRs */}
        {runPRs.length > 0 && (
          <View style={{ marginBottom: 24 }}>
            <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
              Personal Records
            </Text>
            {runPRs.map((pr) => (
              <View
                key={pr.id}
                style={{
                  backgroundColor: `${colors.warning}10`,
                  borderRadius: 12,
                  padding: 14,
                  marginBottom: 8,
                  flexDirection: "row",
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: `${colors.warning}30`,
                }}
              >
                <Text style={{ fontSize: 24, marginRight: 12 }}>🏆</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: "600", color: colors.foreground }}>
                    {pr.exerciseName}
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>
                    {new Date(pr.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </Text>
                </View>
                <Text style={{ fontSize: 20, fontWeight: "800", color: colors.primary }}>
                  {pr.unit === "min/km" ? `${formatPace(pr.value)}/km` : `${pr.value.toFixed(1)} km`}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Empty State */}
        {runWorkouts.length === 0 && (
          <View style={{ alignItems: "center", justifyContent: "center", paddingVertical: 60 }}>
            <Text style={{ fontSize: 48, marginBottom: 16 }}>🏃</Text>
            <Text style={{ fontSize: 18, fontWeight: "700", color: colors.foreground, marginBottom: 8 }}>
              No Running Data Yet
            </Text>
            <Text style={{ fontSize: 14, color: colors.muted, textAlign: "center" }}>
              Log running workouts to see your pace, distance, and performance trends!
            </Text>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

function StatCard({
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
        width: (SCREEN_WIDTH - 60) / 3,
        backgroundColor: colors.surface,
        borderRadius: 12,
        padding: 12,
        alignItems: "center",
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <Text style={{ fontSize: 22, marginBottom: 4 }}>{icon}</Text>
      <Text style={{ fontSize: 18, fontWeight: "800", color: colors.foreground, marginBottom: 2 }}>
        {value}
      </Text>
      <Text style={{ fontSize: 10, color: colors.muted, fontWeight: "600", textAlign: "center" }}>
        {label}
      </Text>
    </View>
  );
}
