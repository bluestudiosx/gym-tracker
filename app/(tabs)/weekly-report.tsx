import { useEffect, useMemo, useState } from "react";
import { ScrollView, Text, View, Pressable, Platform, Share } from "react-native";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { useWorkout } from "@/lib/workout-context";
import { generateWeeklyReport, generateMonthlyReport, generateWeeklyShareText, WeeklyReport, MonthlyReport } from "@/lib/reports";

type Tab = "weekly" | "monthly";

export default function WeeklyReportScreen() {
  const colors = useDynamicColors();
  const { workouts } = useWorkout();
  const [tab, setTab] = useState<Tab>("weekly");

  const weeklyReport = useMemo(() => generateWeeklyReport(workouts), [workouts]);
  const monthlyReport = useMemo(() => generateMonthlyReport(workouts), [workouts]);

  const handleShare = async () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const text = generateWeeklyShareText(weeklyReport);
    try {
      if (Platform.OS === "web") {
        if (navigator.clipboard) await navigator.clipboard.writeText(text);
      } else {
        await Share.share({ message: text });
      }
    } catch (e) {
      console.error("Share error:", e);
    }
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <View>
            <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground }}>Reports</Text>
            <Text style={{ fontSize: 14, color: colors.muted, marginTop: 4 }}>Track your progress over time</Text>
          </View>
          <Pressable
            onPress={handleShare}
            style={({ pressed }) => ({
              padding: 12, borderRadius: 14, backgroundColor: `${colors.primary}15`,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <IconSymbol name="paperplane.fill" size={20} color={colors.primary} />
          </Pressable>
        </View>

        {/* Tab Toggle */}
        <View style={{ flexDirection: "row", backgroundColor: colors.surface, borderRadius: 14, padding: 4, marginBottom: 24 }}>
          {(["weekly", "monthly"] as Tab[]).map((t) => (
            <Pressable
              key={t}
              onPress={() => { setTab(t); if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
              style={({ pressed }) => ({
                flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: "center",
                backgroundColor: tab === t ? colors.primary : "transparent",
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Text style={{ fontSize: 14, fontWeight: "700", color: tab === t ? "#FFFFFF" : colors.muted }}>
                {t === "weekly" ? "This Week" : "This Month"}
              </Text>
            </Pressable>
          ))}
        </View>

        {tab === "weekly" ? (
          <WeeklyView report={weeklyReport} colors={colors} />
        ) : (
          <MonthlyView report={monthlyReport} colors={colors} />
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

function WeeklyView({ report, colors }: { report: WeeklyReport; colors: any }) {
  const diff = report.comparedToPrevWeek;

  return (
    <View style={{ gap: 16 }}>
      {/* Date Range */}
      <View style={{ alignItems: "center", marginBottom: 8 }}>
        <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground }}>
          {report.weekStart} — {report.weekEnd}
        </Text>
      </View>

      {/* Main Stats Grid */}
      <View style={{ flexDirection: "row", gap: 12 }}>
        <StatCard
          label="Workouts"
          value={String(report.totalWorkouts)}
          diff={diff.workouts}
          icon="🏋️"
          colors={colors}
        />
        <StatCard
          label="Duration"
          value={`${report.totalDurationMinutes}m`}
          icon="⏱️"
          colors={colors}
        />
      </View>

      {report.totalVolumeKg > 0 && (
        <View style={{ flexDirection: "row", gap: 12 }}>
          <StatCard
            label="Volume Lifted"
            value={`${report.totalVolumeKg.toLocaleString()} kg`}
            diff={diff.volume}
            diffUnit="kg"
            icon="💪"
            colors={colors}
          />
          <StatCard
            label="Streak"
            value={`${report.streakDays} days`}
            icon="🔥"
            colors={colors}
          />
        </View>
      )}

      {report.totalDistanceKm > 0 && (
        <StatCard
          label="Distance Run"
          value={`${report.totalDistanceKm} km`}
          diff={diff.distance}
          diffUnit="km"
          icon="🏃"
          colors={colors}
          fullWidth
        />
      )}

      {report.totalSwimMeters > 0 && (
        <StatCard
          label="Distance Swum"
          value={`${report.totalSwimMeters} m`}
          icon="🏊"
          colors={colors}
          fullWidth
        />
      )}

      {report.totalCyclingKm > 0 && (
        <StatCard
          label="Distance Cycled"
          value={`${report.totalCyclingKm} km`}
          icon="🚴"
          colors={colors}
          fullWidth
        />
      )}

      {/* Workout Breakdown */}
      <View style={{
        backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1,
        borderColor: colors.border, padding: 16,
      }}>
        <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
          Workout Breakdown
        </Text>
        {(["gym", "running", "swimming", "cycling"] as const).map((type) => {
          const count = report.workoutsByType[type];
          if (count === 0) return null;
          const typeConfig: Record<string, { emoji: string; label: string; color: string }> = {
            gym: { emoji: "🏋️", label: "Gym", color: "#EF4444" },
            running: { emoji: "🏃", label: "Running", color: "#22C55E" },
            swimming: { emoji: "🏊", label: "Swimming", color: "#3B82F6" },
            cycling: { emoji: "🚴", label: "Cycling", color: "#F59E0B" },
          };
          const cfg = typeConfig[type];
          const pct = report.totalWorkouts > 0 ? (count / report.totalWorkouts) * 100 : 0;

          return (
            <View key={type} style={{ marginBottom: 12 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 6 }}>
                <Text style={{ fontSize: 14, color: colors.foreground }}>
                  {cfg.emoji} {cfg.label}
                </Text>
                <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground }}>
                  {count} ({Math.round(pct)}%)
                </Text>
              </View>
              <View style={{ height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: "hidden" }}>
                <View style={{ height: "100%", width: `${pct}%`, backgroundColor: cfg.color, borderRadius: 4 }} />
              </View>
            </View>
          );
        })}
      </View>

      {report.avgRating > 0 && (
        <View style={{
          backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1,
          borderColor: colors.border, padding: 16, alignItems: "center",
        }}>
          <Text style={{ fontSize: 13, color: colors.muted, marginBottom: 4 }}>Average Rating</Text>
          <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground }}>
            {"⭐".repeat(Math.round(report.avgRating))} {report.avgRating}
          </Text>
        </View>
      )}

      {/* Empty State */}
      {report.totalWorkouts === 0 && (
        <View style={{
          backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1,
          borderColor: colors.border, padding: 32, alignItems: "center",
        }}>
          <Text style={{ fontSize: 48, marginBottom: 12 }}>📊</Text>
          <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 4 }}>
            No workouts this week
          </Text>
          <Text style={{ fontSize: 13, color: colors.muted, textAlign: "center" }}>
            Start training to see your weekly stats here!
          </Text>
        </View>
      )}
    </View>
  );
}

function MonthlyView({ report, colors }: { report: MonthlyReport; colors: any }) {
  const monthName = new Date(report.month + "-01").toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <View style={{ gap: 16 }}>
      <View style={{ alignItems: "center", marginBottom: 8 }}>
        <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground }}>{monthName}</Text>
      </View>

      <View style={{ flexDirection: "row", gap: 12 }}>
        <StatCard label="Workouts" value={String(report.totalWorkouts)} icon="🏋️" colors={colors} />
        <StatCard label="Avg/Week" value={String(report.avgWorkoutsPerWeek)} icon="📅" colors={colors} />
      </View>

      <View style={{ flexDirection: "row", gap: 12 }}>
        <StatCard label="Duration" value={`${report.totalDurationMinutes}m`} icon="⏱️" colors={colors} />
        <StatCard label="Best Day" value={report.bestDay} icon="🌟" colors={colors} />
      </View>

      {report.totalVolumeKg > 0 && (
        <StatCard
          label="Total Volume"
          value={`${report.totalVolumeKg.toLocaleString()} kg`}
          diffPercent={report.comparedToPrevMonth.volumePercent}
          icon="💪"
          colors={colors}
          fullWidth
        />
      )}

      {report.totalDistanceKm > 0 && (
        <StatCard label="Distance Run" value={`${report.totalDistanceKm} km`} icon="🏃" colors={colors} fullWidth />
      )}

      {report.totalSwimMeters > 0 && (
        <StatCard label="Distance Swum" value={`${report.totalSwimMeters} m`} icon="🏊" colors={colors} fullWidth />
      )}

      {report.totalCyclingKm > 0 && (
        <StatCard label="Distance Cycled" value={`${report.totalCyclingKm} km`} icon="🚴" colors={colors} fullWidth />
      )}

      {/* vs Last Month */}
      {(report.comparedToPrevMonth.workoutsPercent !== 0 || report.comparedToPrevMonth.volumePercent !== 0) && (
        <View style={{
          backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1,
          borderColor: colors.border, padding: 16,
        }}>
          <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
            vs Last Month
          </Text>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <ComparisonBadge label="Workouts" value={report.comparedToPrevMonth.workoutsPercent} colors={colors} />
            <ComparisonBadge label="Volume" value={report.comparedToPrevMonth.volumePercent} colors={colors} />
          </View>
        </View>
      )}

      {report.totalWorkouts === 0 && (
        <View style={{
          backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1,
          borderColor: colors.border, padding: 32, alignItems: "center",
        }}>
          <Text style={{ fontSize: 48, marginBottom: 12 }}>📊</Text>
          <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 4 }}>
            No workouts this month
          </Text>
          <Text style={{ fontSize: 13, color: colors.muted, textAlign: "center" }}>
            Start training to see your monthly stats here!
          </Text>
        </View>
      )}
    </View>
  );
}

// ─── Components ──────────────────────────────────────────────────────────────

function StatCard({ label, value, diff, diffUnit, diffPercent, icon, colors, fullWidth }: {
  label: string; value: string; diff?: number; diffUnit?: string; diffPercent?: number;
  icon: string; colors: any; fullWidth?: boolean;
}) {
  const hasDiff = diff !== undefined && diff !== 0;
  const hasPercent = diffPercent !== undefined && diffPercent !== 0;
  const isPositive = (diff ?? 0) > 0 || (diffPercent ?? 0) > 0;

  return (
    <View style={{
      flex: fullWidth ? undefined : 1,
      width: fullWidth ? "100%" : undefined,
      backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1,
      borderColor: colors.border, padding: 16,
    }}>
      <Text style={{ fontSize: 24, marginBottom: 8 }}>{icon}</Text>
      <Text style={{ fontSize: 22, fontWeight: "800", color: colors.foreground }}>{value}</Text>
      <Text style={{ fontSize: 12, color: colors.muted, marginTop: 4 }}>{label}</Text>
      {hasDiff && (
        <View style={{
          flexDirection: "row", alignItems: "center", marginTop: 6,
          backgroundColor: isPositive ? `${colors.success}15` : `${colors.error}15`,
          paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, alignSelf: "flex-start",
        }}>
          <Text style={{ fontSize: 11, fontWeight: "700", color: isPositive ? colors.success : colors.error }}>
            {isPositive ? "+" : ""}{diff}{diffUnit ? ` ${diffUnit}` : ""} vs last week
          </Text>
        </View>
      )}
      {hasPercent && (
        <View style={{
          flexDirection: "row", alignItems: "center", marginTop: 6,
          backgroundColor: isPositive ? `${colors.success}15` : `${colors.error}15`,
          paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, alignSelf: "flex-start",
        }}>
          <Text style={{ fontSize: 11, fontWeight: "700", color: isPositive ? colors.success : colors.error }}>
            {isPositive ? "+" : ""}{diffPercent}% vs last month
          </Text>
        </View>
      )}
    </View>
  );
}

function ComparisonBadge({ label, value, colors }: { label: string; value: number; colors: any }) {
  const isPositive = value > 0;
  return (
    <View style={{
      flex: 1, padding: 12, borderRadius: 12, alignItems: "center",
      backgroundColor: isPositive ? `${colors.success}10` : value < 0 ? `${colors.error}10` : colors.background,
    }}>
      <Text style={{
        fontSize: 20, fontWeight: "800",
        color: isPositive ? colors.success : value < 0 ? colors.error : colors.muted,
      }}>
        {isPositive ? "+" : ""}{value}%
      </Text>
      <Text style={{ fontSize: 12, color: colors.muted, marginTop: 4 }}>{label}</Text>
    </View>
  );
}
