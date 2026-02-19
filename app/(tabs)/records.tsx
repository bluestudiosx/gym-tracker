import { useState, useEffect, useCallback } from "react";
import { FlatList, Pressable, ScrollView, Text, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { PersonalRecord } from "@/lib/types";
import { getPersonalRecords } from "@/lib/storage";

export default function RecordsScreen() {
  const colors = useDynamicColors();
  const [records, setRecords] = useState<PersonalRecord[]>([]);
  const [filter, setFilter] = useState<"all" | "gym" | "running">("all");
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    const data = await getPersonalRecords();
    setRecords(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = filter === "all" ? records : records.filter((r) => r.workoutType === filter);

  const gymPRs = filtered.filter((r) => r.workoutType === "gym");
  const runPRs = filtered.filter((r) => r.workoutType === "running");

  const formatValue = (pr: PersonalRecord) => {
    if (pr.unit === "min/km") {
      const mins = Math.floor(pr.value);
      const secs = Math.round((pr.value - mins) * 60);
      return `${mins}:${String(secs).padStart(2, "0")}`;
    }
    if (pr.unit === "km/h") {
      return pr.value.toFixed(1);
    }
    return pr.value.toFixed(1);
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ paddingBottom: 80 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 }}>
          <Text style={{ fontSize: 32, fontWeight: "800", color: colors.foreground }}>
            Personal Records
          </Text>
          <Text style={{ fontSize: 15, color: colors.muted, marginTop: 4 }}>
            Your all-time bests
          </Text>
        </View>

        {/* Filter Tabs */}
        <View style={{ flexDirection: "row", paddingHorizontal: 20, gap: 8, marginBottom: 20 }}>
          {(["all", "gym", "running"] as const).map((f) => (
            <Pressable
              key={f}
              style={({ pressed }) => ({
                paddingHorizontal: 16,
                paddingVertical: 10,
                borderRadius: 20,
                backgroundColor: filter === f ? colors.primary : colors.surface,
                borderWidth: 1,
                borderColor: filter === f ? colors.primary : colors.border,
                opacity: pressed ? 0.8 : 1,
              })}
              onPress={() => setFilter(f)}
            >
              <Text style={{
                fontSize: 14,
                fontWeight: "600",
                color: filter === f ? "#FFFFFF" : colors.foreground,
              }}>
                {f === "all" ? "All" : f === "gym" ? "Gym" : "Running"}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Summary Card */}
        <View style={{
          marginHorizontal: 20,
          marginBottom: 20,
          backgroundColor: `${colors.primary}12`,
          borderRadius: 16,
          padding: 20,
          flexDirection: "row",
          alignItems: "center",
          gap: 16,
        }}>
          <View style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: colors.primary,
            alignItems: "center",
            justifyContent: "center",
          }}>
            <IconSymbol name="trophy.fill" size={28} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground }}>
              {filtered.length}
            </Text>
            <Text style={{ fontSize: 14, color: colors.muted }}>
              Personal Records Set
            </Text>
          </View>
        </View>

        {/* Empty State */}
        {filtered.length === 0 && !loading && (
          <View style={{
            marginHorizontal: 20,
            backgroundColor: colors.surface,
            borderRadius: 16,
            padding: 40,
            alignItems: "center",
            borderWidth: 1,
            borderColor: colors.border,
          }}>
            <IconSymbol name="trophy.fill" size={48} color={colors.muted} />
            <Text style={{ fontSize: 18, fontWeight: "700", color: colors.muted, marginTop: 16 }}>
              No Records Yet
            </Text>
            <Text style={{ fontSize: 14, color: colors.muted, marginTop: 8, textAlign: "center" }}>
              Complete workouts to start setting personal records. PRs are automatically tracked when you lift heavier or run further.
            </Text>
          </View>
        )}

        {/* Gym PRs */}
        {gymPRs.length > 0 && (filter === "all" || filter === "gym") && (
          <View style={{ paddingHorizontal: 20, marginBottom: 24 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <IconSymbol name="dumbbell.fill" size={20} color={colors.primary} />
              <Text style={{ fontSize: 18, fontWeight: "700", color: colors.foreground }}>
                Gym PRs
              </Text>
            </View>
            {gymPRs.map((pr) => (
              <PRCard key={pr.id} pr={pr} colors={colors} formatValue={formatValue} />
            ))}
          </View>
        )}

        {/* Running PRs */}
        {runPRs.length > 0 && (filter === "all" || filter === "running") && (
          <View style={{ paddingHorizontal: 20, marginBottom: 24 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <IconSymbol name="figure.run" size={20} color={colors.primary} />
              <Text style={{ fontSize: 18, fontWeight: "700", color: colors.foreground }}>
                Running PRs
              </Text>
            </View>
            {runPRs.map((pr) => (
              <PRCard key={pr.id} pr={pr} colors={colors} formatValue={formatValue} />
            ))}
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

function PRCard({
  pr,
  colors,
  formatValue,
}: {
  pr: PersonalRecord;
  colors: any;
  formatValue: (pr: PersonalRecord) => string;
}) {
  return (
    <View style={{
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 16,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: "row",
      alignItems: "center",
    }}>
      <View style={{
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: `${colors.warning}20`,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 14,
      }}>
        <Text style={{ fontSize: 22 }}>🏆</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground }}>
          {pr.exerciseName}
        </Text>
        <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>
          {new Date(pr.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
        </Text>
      </View>
      <View style={{ alignItems: "flex-end" }}>
        <Text style={{ fontSize: 22, fontWeight: "800", color: colors.primary }}>
          {formatValue(pr)}
        </Text>
        <Text style={{ fontSize: 11, color: colors.muted, fontWeight: "600" }}>
          {pr.unit === "min/km" ? "min/km" : pr.unit === "km/h" ? "km" : "kg"}
        </Text>
      </View>
    </View>
  );
}
