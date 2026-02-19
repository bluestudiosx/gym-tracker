import { ScrollView, Text, View } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { useWorkout } from "@/lib/workout-context";
import { useMemo } from "react";

export default function SwimmingStatsScreen() {
  const colors = useDynamicColors();
  const { workouts } = useWorkout();

  const swimmingWorkouts = useMemo(() => workouts.filter((w) => w.type === "swimming"), [workouts]);

  const stats = useMemo(() => {
    const totalSessions = swimmingWorkouts.length;
    const totalLaps = swimmingWorkouts.reduce((sum, w) => sum + (w.laps || 0), 0);
    const totalDistance = swimmingWorkouts.reduce((sum, w) => sum + (w.swimDistance || 0), 0);
    const totalDuration = swimmingWorkouts.reduce((sum, w) => sum + (w.durationSeconds || 0), 0);
    const avgDuration = totalSessions > 0 ? totalDuration / totalSessions : 0;
    const avgLaps = totalSessions > 0 ? totalLaps / totalSessions : 0;

    const paces = swimmingWorkouts.filter((w) => w.avgPacePer100m).map((w) => w.avgPacePer100m!);
    const bestPace = paces.length > 0 ? Math.min(...paces) : 0;
    const avgPace = paces.length > 0 ? paces.reduce((a, b) => a + b, 0) / paces.length : 0;

    const strokeCounts: Record<string, number> = {};
    swimmingWorkouts.forEach((w) => {
      if (w.strokeType) strokeCounts[w.strokeType] = (strokeCounts[w.strokeType] || 0) + 1;
    });
    const favoriteStroke = Object.entries(strokeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A";

    return { totalSessions, totalLaps, totalDistance, totalDuration, avgDuration, avgLaps, bestPace, avgPace, favoriteStroke };
  }, [swimmingWorkouts]);

  const formatPace = (seconds: number) => {
    if (!seconds) return "--:--";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const formatDur = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 16, paddingBottom: 100 }}>
        <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground, marginBottom: 20 }}>
          🏊 Swimming Stats
        </Text>

        {swimmingWorkouts.length === 0 ? (
          <View style={{ alignItems: "center", paddingVertical: 60 }}>
            <Text style={{ fontSize: 48, marginBottom: 16 }}>🏊</Text>
            <Text style={{ fontSize: 18, fontWeight: "700", color: colors.foreground, marginBottom: 8 }}>
              No Swimming Data
            </Text>
            <Text style={{ fontSize: 14, color: colors.muted, textAlign: "center" }}>
              Complete your first swim to see stats here.
            </Text>
          </View>
        ) : (
          <>
            {/* Overview Cards */}
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 24 }}>
              {[
                { label: "Sessions", value: stats.totalSessions.toString(), icon: "🏊" },
                { label: "Total Laps", value: stats.totalLaps.toString(), icon: "🔄" },
                { label: "Distance", value: stats.totalDistance >= 1000 ? `${(stats.totalDistance / 1000).toFixed(1)} km` : `${stats.totalDistance}m`, icon: "📏" },
                { label: "Total Time", value: formatDur(stats.totalDuration), icon: "⏱️" },
                { label: "Best /100m", value: formatPace(stats.bestPace), icon: "⚡" },
                { label: "Avg /100m", value: formatPace(stats.avgPace), icon: "📊" },
                { label: "Avg Laps", value: stats.avgLaps.toFixed(1), icon: "🔢" },
                { label: "Fav Stroke", value: stats.favoriteStroke.charAt(0).toUpperCase() + stats.favoriteStroke.slice(1), icon: "💧" },
              ].map((item) => (
                <View
                  key={item.label}
                  style={{
                    flex: 1,
                    minWidth: "45%",
                    backgroundColor: colors.surface,
                    borderRadius: 14,
                    padding: 14,
                    borderWidth: 1,
                    borderColor: colors.border,
                    alignItems: "center",
                  }}
                >
                  <Text style={{ fontSize: 20, marginBottom: 6 }}>{item.icon}</Text>
                  <Text style={{ fontSize: 18, fontWeight: "800", color: colors.foreground }}>{item.value}</Text>
                  <Text style={{ fontSize: 11, color: colors.muted, fontWeight: "600", marginTop: 2 }}>{item.label}</Text>
                </View>
              ))}
            </View>

            {/* Recent Sessions */}
            <Text style={{ fontSize: 18, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
              Session History
            </Text>
            {swimmingWorkouts.slice(0, 10).map((w) => (
              <View
                key={w.id}
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: 12,
                  padding: 14,
                  marginBottom: 10,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground, marginBottom: 4 }}>
                  {w.name || "Swim Session"}
                </Text>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
                  {w.laps && <Text style={{ fontSize: 13, color: colors.muted }}>{w.laps} laps</Text>}
                  {w.swimDistance && <Text style={{ fontSize: 13, color: colors.muted }}>{w.swimDistance}m</Text>}
                  {w.avgPacePer100m && <Text style={{ fontSize: 13, color: colors.muted }}>{formatPace(w.avgPacePer100m)} /100m</Text>}
                  {w.strokeType && <Text style={{ fontSize: 13, color: colors.muted }}>{w.strokeType}</Text>}
                </View>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
