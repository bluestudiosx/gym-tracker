import { ScrollView, Text, View, Dimensions } from "react-native";
import { LineChart, BarChart, PieChart } from "react-native-chart-kit";

import { ScreenContainer } from "@/components/screen-container";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { useWorkout } from "@/lib/workout-context";
import { formatVolume, formatDate } from "@/lib/helpers";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const chartWidth = SCREEN_WIDTH - 40;

export default function StatsScreen() {
  const colors = useDynamicColors();
  const { workouts, stats } = useWorkout();

  // Calculate volume trend (last 12 workouts)
  const volumeTrend = workouts
    .slice(0, 12)
    .reverse()
    .map((w) => w.totalVolumeKg || 0);

  // Calculate workouts per week (last 8 weeks)
  const now = new Date();
  const weeklyData: number[] = [];
  for (let i = 7; i >= 0; i--) {
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - (now.getDay() + 7 * i));
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);

    const count = workouts.filter((w) => {
      const d = new Date(w.date);
      return d >= weekStart && d < weekEnd;
    }).length;
    weeklyData.push(count);
  }

  // Calculate exercise distribution
  const exerciseCount: { [key: string]: number } = {};
  workouts.forEach((w) => {
    w.exercises.forEach((e) => {
      exerciseCount[e.name] = (exerciseCount[e.name] || 0) + 1;
    });
  });

  const topExercises = Object.entries(exerciseCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const pieData = topExercises.map(([name, count]) => ({
    name: name.length > 12 ? name.substring(0, 10) + ".." : name,
    population: count,
    color: colors.primary,
    legendFontColor: colors.foreground,
    legendFontSize: 12,
  }));

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 16, paddingBottom: 100 }}>
        {/* Header */}
        <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground, marginBottom: 20 }}>
          📊 Stats
        </Text>

        {/* Key Metrics */}
        <View style={{ flexDirection: "row", gap: 12, marginBottom: 24 }}>
          <MetricCard
            label="Total Workouts"
            value={stats.totalWorkouts.toString()}
            icon="💪"
            colors={colors}
          />
          <MetricCard
            label="Current Streak"
            value={`${stats.currentStreak}d`}
            icon="🔥"
            colors={colors}
          />
          <MetricCard
            label="Total Volume"
            value={formatVolume(stats.totalVolumeKg)}
            icon="⚖️"
            colors={colors}
          />
        </View>

        {/* Volume Trend Chart */}
        {volumeTrend.length > 0 && (
          <View style={{ marginBottom: 24 }}>
            <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
              Volume Trend (Last 12 Workouts)
            </Text>
            <View style={{
              backgroundColor: colors.surface,
              borderRadius: 12,
              padding: 12,
              borderWidth: 1,
              borderColor: colors.border,
            }}>
              <LineChart
                data={{
                  labels: volumeTrend.map((_, i) => `W${i + 1}`),
                  datasets: [{ data: volumeTrend }],
                }}
                width={chartWidth - 24}
                height={220}
                yAxisLabel=""
                yAxisSuffix="kg"
                chartConfig={{
                  backgroundColor: colors.surface,
                  backgroundGradientFrom: colors.surface,
                  backgroundGradientTo: colors.surface,
                  color: () => colors.primary,
                  strokeWidth: 2,
                  propsForDots: { r: "4", fill: colors.primary },
                  propsForLabels: { fontSize: 12, fill: colors.muted },
                  propsForBackgroundLines: { stroke: colors.border },
                }}
                style={{ borderRadius: 8 }}
              />
            </View>
          </View>
        )}

        {/* Weekly Workouts Chart */}
        {weeklyData.length > 0 && (
          <View style={{ marginBottom: 24 }}>
            <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
              Workouts Per Week (Last 8 Weeks)
            </Text>
            <View style={{
              backgroundColor: colors.surface,
              borderRadius: 12,
              padding: 12,
              borderWidth: 1,
              borderColor: colors.border,
            }}>
              <BarChart
                data={{
                  labels: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"],
                  datasets: [{ data: weeklyData }],
                }}
                width={chartWidth - 24}
                height={220}
                yAxisLabel=""
                yAxisSuffix=""
                chartConfig={{
                  backgroundColor: colors.surface,
                  backgroundGradientFrom: colors.surface,
                  backgroundGradientTo: colors.surface,
                  color: () => colors.primary,
                  strokeWidth: 2,
                  propsForLabels: { fontSize: 12, fill: colors.muted },
                  propsForBackgroundLines: { stroke: colors.border },
                }}
                style={{ borderRadius: 8 }}
              />
            </View>
          </View>
        )}

        {/* Top Exercises */}
        {topExercises.length > 0 && (
          <View style={{ marginBottom: 24 }}>
            <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
              Top 5 Exercises
            </Text>
            {topExercises.map(([name, count], idx) => (
              <View
                key={idx}
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: 12,
                  padding: 12,
                  marginBottom: 8,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Text style={{ fontSize: 14, color: colors.foreground, fontWeight: "600", flex: 1 }}>
                  {name}
                </Text>
                <View style={{
                  backgroundColor: colors.primary,
                  borderRadius: 8,
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                }}>
                  <Text style={{ color: "#FFFFFF", fontWeight: "700", fontSize: 13 }}>
                    {count}x
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Empty State */}
        {workouts.length === 0 && (
          <View style={{ alignItems: "center", justifyContent: "center", paddingVertical: 60 }}>
            <Text style={{ fontSize: 48, marginBottom: 16 }}>📊</Text>
            <Text style={{ fontSize: 18, fontWeight: "700", color: colors.foreground, marginBottom: 8 }}>
              No Data Yet
            </Text>
            <Text style={{ fontSize: 14, color: colors.muted, textAlign: "center" }}>
              Start logging workouts to see your stats and progress!
            </Text>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

function MetricCard({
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
        flex: 1,
        backgroundColor: colors.surface,
        borderRadius: 12,
        padding: 12,
        alignItems: "center",
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <Text style={{ fontSize: 24, marginBottom: 6 }}>{icon}</Text>
      <Text style={{ fontSize: 20, fontWeight: "800", color: colors.foreground, marginBottom: 4 }}>
        {value}
      </Text>
      <Text style={{ fontSize: 11, color: colors.muted, fontWeight: "600", textAlign: "center" }}>
        {label}
      </Text>
    </View>
  );
}
