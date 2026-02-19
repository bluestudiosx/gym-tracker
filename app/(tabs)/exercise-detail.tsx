import { useMemo } from "react";
import { ScrollView, Text, View, Dimensions, Pressable } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { LineChart } from "react-native-chart-kit";

import { ScreenContainer } from "@/components/screen-container";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { useWorkout } from "@/lib/workout-context";
import { formatVolume, formatDuration } from "@/lib/helpers";
import { IconSymbol } from "@/components/ui/icon-symbol";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const chartWidth = SCREEN_WIDTH - 40;

interface SessionData {
  date: string;
  sets: { weight: number; reps: number; completed: boolean }[];
  maxWeight: number;
  totalVolume: number;
  totalSets: number;
  totalReps: number;
  workoutName: string;
}

export default function ExerciseDetailScreen() {
  const colors = useDynamicColors();
  const { workouts } = useWorkout();
  const params = useLocalSearchParams<{ name: string; muscleGroup: string }>();
  const exerciseName = params.name || "";
  const muscleGroup = params.muscleGroup || "";

  const sessions = useMemo(() => {
    const gymWorkouts = workouts
      .filter((w) => w.type === "gym")
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const result: SessionData[] = [];
    gymWorkouts.forEach((w) => {
      w.exercises.forEach((e) => {
        if (e.name !== exerciseName) return;
        const completedSets = e.sets.filter((s) => s.completed);
        if (completedSets.length === 0) return;

        result.push({
          date: w.date,
          sets: completedSets.map((s) => ({ weight: s.weight, reps: s.reps, completed: s.completed })),
          maxWeight: Math.max(...completedSets.map((s) => s.weight)),
          totalVolume: completedSets.reduce((sum, s) => sum + s.weight * s.reps, 0),
          totalSets: completedSets.length,
          totalReps: completedSets.reduce((sum, s) => sum + s.reps, 0),
          workoutName: w.name,
        });
      });
    });
    return result;
  }, [workouts, exerciseName]);

  // Overall stats
  const totalVolume = sessions.reduce((s, sess) => s + sess.totalVolume, 0);
  const totalSets = sessions.reduce((s, sess) => s + sess.totalSets, 0);
  const totalReps = sessions.reduce((s, sess) => s + sess.totalReps, 0);
  const bestWeight = sessions.length > 0 ? Math.max(...sessions.map((s) => s.maxWeight)) : 0;
  const avgWeight =
    sessions.length > 0
      ? sessions.reduce((s, sess) => s + sess.maxWeight, 0) / sessions.length
      : 0;
  const firstWeight = sessions.length > 0 ? sessions[0].maxWeight : 0;
  const latestWeight = sessions.length > 0 ? sessions[sessions.length - 1].maxWeight : 0;
  const strengthGain = latestWeight - firstWeight;

  // Best set (highest single-set volume)
  let bestSetWeight = 0;
  let bestSetReps = 0;
  let bestSetVolume = 0;
  sessions.forEach((sess) => {
    sess.sets.forEach((s) => {
      const vol = s.weight * s.reps;
      if (vol > bestSetVolume) {
        bestSetVolume = vol;
        bestSetWeight = s.weight;
        bestSetReps = s.reps;
      }
    });
  });

  // Weight progression data (for chart)
  const weightProgression = sessions.map((s) => s.maxWeight);
  const volumeProgression = sessions.map((s) => s.totalVolume);
  const chartLabels = sessions.map((s) => {
    const d = new Date(s.date);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  });

  // Only show last 15 data points for readability
  const maxPoints = 15;
  const displayWeights =
    weightProgression.length > maxPoints
      ? weightProgression.slice(-maxPoints)
      : weightProgression;
  const displayVolumes =
    volumeProgression.length > maxPoints
      ? volumeProgression.slice(-maxPoints)
      : volumeProgression;
  const displayLabels =
    chartLabels.length > maxPoints ? chartLabels.slice(-maxPoints) : chartLabels;
  // Show every other label to avoid crowding
  const sparseLabels = displayLabels.map((l, i) =>
    i % Math.ceil(displayLabels.length / 6) === 0 ? l : ""
  );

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

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 16, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Back Button */}
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 16,
            opacity: pressed ? 0.6 : 1,
          })}
        >
          <IconSymbol size={20} name="chevron.left.forwardslash.chevron.right" color={colors.primary} />
          <Text style={{ fontSize: 15, color: colors.primary, fontWeight: "600", marginLeft: 4 }}>
            Back
          </Text>
        </Pressable>

        {/* Header */}
        <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground }}>
          {exerciseName}
        </Text>
        <Text style={{ fontSize: 15, color: colors.primary, fontWeight: "600", marginTop: 4, marginBottom: 20 }}>
          {muscleGroup} · {sessions.length} session{sessions.length !== 1 ? "s" : ""}
        </Text>

        {/* Overview Cards */}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 24 }}>
          <OverviewCard label="Best Weight" value={`${bestWeight} kg`} icon="🏋️" colors={colors} />
          <OverviewCard label="Total Volume" value={formatVolume(totalVolume)} icon="⚖️" colors={colors} />
          <OverviewCard label="Total Sets" value={`${totalSets}`} icon="📋" colors={colors} />
          <OverviewCard label="Total Reps" value={`${totalReps}`} icon="🔄" colors={colors} />
          <OverviewCard label="Avg Weight" value={`${avgWeight.toFixed(1)} kg`} icon="📊" colors={colors} />
          <OverviewCard label="Sessions" value={`${sessions.length}`} icon="📅" colors={colors} />
        </View>

        {/* Best Set */}
        {bestSetVolume > 0 && (
          <View
            style={{
              backgroundColor: `${colors.warning}15`,
              borderRadius: 14,
              padding: 16,
              marginBottom: 20,
              borderWidth: 1,
              borderColor: `${colors.warning}30`,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 28, marginRight: 14 }}>🏆</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground }}>
                Best Set
              </Text>
              <Text style={{ fontSize: 13, color: colors.muted, marginTop: 2 }}>
                {bestSetWeight} kg × {bestSetReps} reps = {formatVolume(bestSetVolume)}
              </Text>
            </View>
          </View>
        )}

        {/* Strength Progress */}
        {sessions.length > 1 && (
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
            <Text style={{ fontSize: 28, marginRight: 14 }}>
              {strengthGain > 0 ? "📈" : strengthGain < 0 ? "📉" : "➡️"}
            </Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground }}>
                Strength Progress
              </Text>
              <Text style={{ fontSize: 13, color: colors.muted, marginTop: 2 }}>
                {firstWeight} kg → {latestWeight} kg
              </Text>
            </View>
            <View
              style={{
                backgroundColor:
                  strengthGain > 0
                    ? `${colors.success}20`
                    : strengthGain < 0
                    ? `${colors.error}20`
                    : `${colors.muted}20`,
                borderRadius: 10,
                paddingHorizontal: 12,
                paddingVertical: 6,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "800",
                  color:
                    strengthGain > 0
                      ? colors.success
                      : strengthGain < 0
                      ? colors.error
                      : colors.muted,
                }}
              >
                {strengthGain > 0 ? "+" : ""}
                {strengthGain} kg
              </Text>
            </View>
          </View>
        )}

        {/* Weight Progression Chart */}
        {displayWeights.length > 1 && (
          <View style={{ marginBottom: 24 }}>
            <Text
              style={{
                fontSize: 16,
                fontWeight: "700",
                color: colors.foreground,
                marginBottom: 12,
              }}
            >
              Weight Progression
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
                  labels: sparseLabels,
                  datasets: [{ data: displayWeights.length > 0 ? displayWeights : [0] }],
                }}
                width={chartWidth - 24}
                height={200}
                yAxisLabel=""
                yAxisSuffix=" kg"
                chartConfig={chartConfig}
                bezier
                style={{ borderRadius: 8 }}
              />
            </View>
          </View>
        )}

        {/* Volume Progression Chart */}
        {displayVolumes.length > 1 && (
          <View style={{ marginBottom: 24 }}>
            <Text
              style={{
                fontSize: 16,
                fontWeight: "700",
                color: colors.foreground,
                marginBottom: 12,
              }}
            >
              Volume Per Session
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
                  labels: sparseLabels,
                  datasets: [{ data: displayVolumes.length > 0 ? displayVolumes : [0] }],
                }}
                width={chartWidth - 24}
                height={200}
                yAxisLabel=""
                yAxisSuffix=" kg"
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

        {/* Session History */}
        <Text
          style={{
            fontSize: 16,
            fontWeight: "700",
            color: colors.foreground,
            marginBottom: 12,
          }}
        >
          Session History
        </Text>
        {[...sessions].reverse().map((sess, idx) => (
          <View
            key={idx}
            style={{
              backgroundColor: colors.surface,
              borderRadius: 14,
              padding: 16,
              marginBottom: 10,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            {/* Session Header */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <View>
                <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground }}>
                  {sess.workoutName}
                </Text>
                <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>
                  {new Date(sess.date).toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text style={{ fontSize: 14, fontWeight: "700", color: colors.primary }}>
                  {sess.maxWeight} kg
                </Text>
                <Text style={{ fontSize: 11, color: colors.muted }}>
                  {formatVolume(sess.totalVolume)}
                </Text>
              </View>
            </View>

            {/* Sets Table */}
            <View
              style={{
                backgroundColor: `${colors.primary}08`,
                borderRadius: 10,
                padding: 10,
              }}
            >
              <View style={{ flexDirection: "row", marginBottom: 6 }}>
                <Text style={{ flex: 1, fontSize: 11, fontWeight: "700", color: colors.muted }}>
                  SET
                </Text>
                <Text
                  style={{
                    flex: 1,
                    fontSize: 11,
                    fontWeight: "700",
                    color: colors.muted,
                    textAlign: "center",
                  }}
                >
                  WEIGHT
                </Text>
                <Text
                  style={{
                    flex: 1,
                    fontSize: 11,
                    fontWeight: "700",
                    color: colors.muted,
                    textAlign: "center",
                  }}
                >
                  REPS
                </Text>
                <Text
                  style={{
                    flex: 1,
                    fontSize: 11,
                    fontWeight: "700",
                    color: colors.muted,
                    textAlign: "right",
                  }}
                >
                  VOLUME
                </Text>
              </View>
              {sess.sets.map((set, setIdx) => (
                <View
                  key={setIdx}
                  style={{
                    flexDirection: "row",
                    paddingVertical: 4,
                    borderTopWidth: setIdx > 0 ? 1 : 0,
                    borderTopColor: `${colors.border}50`,
                  }}
                >
                  <Text style={{ flex: 1, fontSize: 13, color: colors.foreground, fontWeight: "600" }}>
                    {setIdx + 1}
                  </Text>
                  <Text
                    style={{
                      flex: 1,
                      fontSize: 13,
                      color: colors.foreground,
                      textAlign: "center",
                    }}
                  >
                    {set.weight} kg
                  </Text>
                  <Text
                    style={{
                      flex: 1,
                      fontSize: 13,
                      color: colors.foreground,
                      textAlign: "center",
                    }}
                  >
                    {set.reps}
                  </Text>
                  <Text
                    style={{
                      flex: 1,
                      fontSize: 13,
                      color: colors.primary,
                      fontWeight: "600",
                      textAlign: "right",
                    }}
                  >
                    {formatVolume(set.weight * set.reps)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ))}

        {sessions.length === 0 && (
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
              No Data Yet
            </Text>
            <Text style={{ fontSize: 14, color: colors.muted, textAlign: "center" }}>
              Log workouts with this exercise to see your progress!
            </Text>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

function OverviewCard({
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
      <Text style={{ fontSize: 16, fontWeight: "800", color: colors.foreground, marginBottom: 2 }}>
        {value}
      </Text>
      <Text style={{ fontSize: 10, color: colors.muted, fontWeight: "600", textAlign: "center" }}>
        {label}
      </Text>
    </View>
  );
}
