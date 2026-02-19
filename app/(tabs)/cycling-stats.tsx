import { ScrollView, Text, View } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { useWorkout } from "@/lib/workout-context";
import { useMemo } from "react";

export default function CyclingStatsScreen() {
  const colors = useDynamicColors();
  const { workouts } = useWorkout();

  const cyclingWorkouts = useMemo(() => workouts.filter((w) => w.type === "cycling"), [workouts]);

  const stats = useMemo(() => {
    const totalRides = cyclingWorkouts.length;
    const totalDistance = cyclingWorkouts.reduce((sum, w) => sum + (w.cyclingDistance || 0), 0);
    const totalElevation = cyclingWorkouts.reduce((sum, w) => sum + (w.cyclingElevation || 0), 0);
    const totalDuration = cyclingWorkouts.reduce((sum, w) => sum + (w.durationSeconds || 0), 0);
    const avgDuration = totalRides > 0 ? totalDuration / totalRides : 0;
    const avgDistance = totalRides > 0 ? totalDistance / totalRides : 0;

    const speeds = cyclingWorkouts.filter((w) => w.avgSpeed).map((w) => w.avgSpeed!);
    const bestSpeed = speeds.length > 0 ? Math.max(...speeds) : 0;
    const avgSpeed = speeds.length > 0 ? speeds.reduce((a, b) => a + b, 0) / speeds.length : 0;

    const maxSpeeds = cyclingWorkouts.filter((w) => w.maxSpeed).map((w) => w.maxSpeed!);
    const topSpeed = maxSpeeds.length > 0 ? Math.max(...maxSpeeds) : 0;

    const longestRide = cyclingWorkouts.reduce((best, w) => {
      if ((w.cyclingDistance || 0) > best) return w.cyclingDistance || 0;
      return best;
    }, 0);

    return { totalRides, totalDistance, totalElevation, totalDuration, avgDuration, avgDistance, bestSpeed, avgSpeed, topSpeed, longestRide };
  }, [cyclingWorkouts]);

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
          🚴 Cycling Stats
        </Text>

        {cyclingWorkouts.length === 0 ? (
          <View style={{ alignItems: "center", paddingVertical: 60 }}>
            <Text style={{ fontSize: 48, marginBottom: 16 }}>🚴</Text>
            <Text style={{ fontSize: 18, fontWeight: "700", color: colors.foreground, marginBottom: 8 }}>
              No Cycling Data
            </Text>
            <Text style={{ fontSize: 14, color: colors.muted, textAlign: "center" }}>
              Complete your first ride to see stats here.
            </Text>
          </View>
        ) : (
          <>
            {/* Overview Cards */}
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 24 }}>
              {[
                { label: "Total Rides", value: stats.totalRides.toString(), icon: "🚴" },
                { label: "Distance", value: `${stats.totalDistance.toFixed(1)} km`, icon: "📏" },
                { label: "Elevation", value: `${Math.round(stats.totalElevation)}m`, icon: "⛰️" },
                { label: "Total Time", value: formatDur(stats.totalDuration), icon: "⏱️" },
                { label: "Best Avg Speed", value: `${stats.bestSpeed.toFixed(1)} km/h`, icon: "⚡" },
                { label: "Avg Speed", value: `${stats.avgSpeed.toFixed(1)} km/h`, icon: "📊" },
                { label: "Top Speed", value: stats.topSpeed ? `${stats.topSpeed.toFixed(1)} km/h` : "--", icon: "🏎️" },
                { label: "Longest Ride", value: `${stats.longestRide.toFixed(1)} km`, icon: "🏆" },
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

            {/* Recent Rides */}
            <Text style={{ fontSize: 18, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
              Ride History
            </Text>
            {cyclingWorkouts.slice(0, 10).map((w) => (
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
                  {w.name || "Cycling Ride"}
                </Text>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
                  {w.cyclingDistance && <Text style={{ fontSize: 13, color: colors.muted }}>{w.cyclingDistance.toFixed(1)} km</Text>}
                  {w.avgSpeed && <Text style={{ fontSize: 13, color: colors.muted }}>{w.avgSpeed.toFixed(1)} km/h avg</Text>}
                  {w.cyclingElevation && <Text style={{ fontSize: 13, color: colors.muted }}>{Math.round(w.cyclingElevation)}m elev</Text>}
                  <Text style={{ fontSize: 13, color: colors.muted }}>{formatDur(w.durationSeconds)}</Text>
                </View>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
