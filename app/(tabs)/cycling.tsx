import { ScrollView, Text, View, TouchableOpacity } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { useWorkout } from "@/lib/workout-context";
import { formatDate, formatDuration } from "@/lib/helpers";
import { router } from "expo-router";

export default function CyclingScreen() {
  const colors = useDynamicColors();
  const { workouts, stats } = useWorkout();

  const cyclingWorkouts = workouts.filter((w) => w.type === "cycling");
  const recentCycling = cyclingWorkouts.slice(0, 5);

  const totalDistance = cyclingWorkouts.reduce((sum, w) => sum + (w.cyclingDistance || 0), 0);
  const totalElevation = cyclingWorkouts.reduce((sum, w) => sum + (w.cyclingElevation || 0), 0);
  const bestSpeed = cyclingWorkouts.reduce((best, w) => {
    if (w.avgSpeed && w.avgSpeed > best) return w.avgSpeed;
    return best;
  }, 0);

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 16, paddingBottom: 100 }}>
        {/* Header */}
        <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground, marginBottom: 20 }}>
          🚴 Cycling
        </Text>

        {/* Hero Card */}
        <View
          style={{
            backgroundColor: "#F59E0B",
            borderRadius: 16,
            padding: 20,
            marginBottom: 20,
            shadowColor: "#F59E0B",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 5,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: "600", color: "#FFFFFF", opacity: 0.9, marginBottom: 8 }}>
            TOTAL DISTANCE
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <View>
              <Text style={{ fontSize: 48, fontWeight: "800", color: "#FFFFFF", lineHeight: 56 }}>
                {totalDistance.toFixed(1)}
              </Text>
              <Text style={{ fontSize: 14, color: "#FFFFFF", fontWeight: "600" }}>km</Text>
            </View>
            <Text style={{ fontSize: 48 }}>🚴</Text>
          </View>
        </View>

        {/* Stats Row */}
        <View style={{ flexDirection: "row", gap: 12, marginBottom: 24 }}>
          <StatBox label="Rides" value={cyclingWorkouts.length.toString()} icon="🚴" colors={colors} />
          <StatBox label="Elevation" value={`${Math.round(totalElevation)}m`} icon="⛰️" colors={colors} />
          <StatBox label="Top Speed" value={bestSpeed ? `${bestSpeed.toFixed(1)}` : "--"} icon="⚡" colors={colors} />
        </View>

        {/* Start Workout Button */}
        <TouchableOpacity
          style={{
            backgroundColor: "#F59E0B",
            borderRadius: 12,
            paddingVertical: 14,
            paddingHorizontal: 16,
            alignItems: "center",
            marginBottom: 24,
            shadowColor: "#F59E0B",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.2,
            shadowRadius: 4,
            elevation: 3,
          }}
          onPress={() => router.push("/workout/new" as never)}
          activeOpacity={0.8}
        >
          <Text style={{ fontSize: 16, fontWeight: "700", color: "#FFFFFF" }}>
            🚴 Start Cycling Workout
          </Text>
        </TouchableOpacity>

        {/* Recent Rides */}
        <Text style={{ fontSize: 18, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
          Recent Rides
        </Text>

        {recentCycling.length > 0 ? (
          recentCycling.map((workout) => (
            <TouchableOpacity
              key={workout.id}
              style={{
                backgroundColor: colors.surface,
                borderRadius: 12,
                padding: 14,
                marginBottom: 10,
                borderWidth: 1,
                borderColor: colors.border,
              }}
              onPress={() => router.push(`/workout/${workout.id}` as never)}
              activeOpacity={0.7}
            >
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground, marginBottom: 4 }}>
                    {workout.name || "Cycling Workout"}
                  </Text>
                  <Text style={{ fontSize: 13, color: colors.muted }}>
                    {formatDate(workout.date)} • {formatDuration(workout.durationSeconds)}
                    {workout.cyclingDistance ? ` • ${workout.cyclingDistance.toFixed(1)} km` : ""}
                    {workout.avgSpeed ? ` • ${workout.avgSpeed.toFixed(1)} km/h` : ""}
                  </Text>
                </View>
                <Text style={{ fontSize: 20 }}>🚴</Text>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View style={{ alignItems: "center", justifyContent: "center", paddingVertical: 60 }}>
            <Text style={{ fontSize: 48, marginBottom: 16 }}>🚴</Text>
            <Text style={{ fontSize: 18, fontWeight: "700", color: colors.foreground, marginBottom: 8 }}>
              No Rides Yet
            </Text>
            <Text style={{ fontSize: 14, color: colors.muted, textAlign: "center" }}>
              Start your first cycling workout and track your distance, speed, and elevation!
            </Text>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

function StatBox({ label, value, icon, colors }: { label: string; value: string; icon: string; colors: any }) {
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
      <Text style={{ fontSize: 20, marginBottom: 6 }}>{icon}</Text>
      <Text style={{ fontSize: 18, fontWeight: "800", color: colors.foreground, marginBottom: 4 }}>{value}</Text>
      <Text style={{ fontSize: 11, color: colors.muted, fontWeight: "600" }}>{label}</Text>
    </View>
  );
}
