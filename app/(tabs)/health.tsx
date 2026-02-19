import { ScrollView, Text, View, Pressable, Platform } from "react-native";
import { useEffect, useState } from "react";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import {
  getHealthSummary,
  HealthSummary,
  getTodayWaterIntake,
  getTodayCalories,
  getAverageSleep,
  addWaterEntry,
} from "@/lib/health-tracking";

export default function HealthScreen() {
  const colors = useDynamicColors();
  const [summary, setSummary] = useState<HealthSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSummary();
  }, []);

  const loadSummary = async () => {
    setLoading(true);
    const data = await getHealthSummary();
    setSummary(data);
    setLoading(false);
  };

  const handleAddWater = async (ml: number) => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await addWaterEntry(ml);
    await loadSummary();
  };

  if (loading || !summary) {
    return (
      <ScreenContainer>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color: colors.muted }}>Loading health data...</Text>
        </View>
      </ScreenContainer>
    );
  }

  const waterGoal = 2500; // ml
  const waterPercent = Math.min((summary.totalWaterToday / waterGoal) * 100, 100);
  const calorieGoal = 2000; // kcal
  const caloriePercent = Math.min((summary.totalCaloriesToday / calorieGoal) * 100, 100);

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={{ marginBottom: 24 }}>
          <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground }}>Health</Text>
          <Text style={{ fontSize: 14, color: colors.muted, marginTop: 4 }}>
            Track sleep, water, and nutrition
          </Text>
        </View>

        {/* Sleep Card */}
        <View style={{
          backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1,
          borderColor: colors.border, padding: 16, marginBottom: 16,
        }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
            <View>
              <Text style={{ fontSize: 13, color: colors.muted, fontWeight: "600" }}>SLEEP</Text>
              <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground, marginTop: 4 }}>
                {summary.averageSleep}h
              </Text>
              <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>7-day average</Text>
            </View>
            <View style={{
              paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20,
              backgroundColor: summary.sleepQualityTrend === "improving" ? `${colors.success}15` : `${colors.warning}15`,
            }}>
              <Text style={{
                fontSize: 11, fontWeight: "700",
                color: summary.sleepQualityTrend === "improving" ? colors.success : colors.warning,
              }}>
                {summary.sleepQualityTrend === "improving" ? "📈 Improving" : summary.sleepQualityTrend === "stable" ? "→ Stable" : "📉 Declining"}
              </Text>
            </View>
          </View>
          <Text style={{ fontSize: 12, color: colors.muted }}>
            💡 Aim for 7-9 hours for optimal recovery
          </Text>
        </View>

        {/* Water Card */}
        <View style={{
          backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1,
          borderColor: colors.border, padding: 16, marginBottom: 16,
        }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
            <View>
              <Text style={{ fontSize: 13, color: colors.muted, fontWeight: "600" }}>HYDRATION</Text>
              <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground, marginTop: 4 }}>
                {summary.totalWaterToday}ml
              </Text>
              <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>Goal: {waterGoal}ml</Text>
            </View>
            <View style={{
              paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20,
              backgroundColor: summary.hydrationStatus === "optimal" ? `${colors.success}15` : `${colors.warning}15`,
            }}>
              <Text style={{
                fontSize: 11, fontWeight: "700",
                color: summary.hydrationStatus === "optimal" ? colors.success : colors.warning,
              }}>
                {summary.hydrationStatus === "optimal" ? "💧 Optimal" : summary.hydrationStatus === "adequate" ? "✓ Adequate" : "⚠️ Low"}
              </Text>
            </View>
          </View>

          {/* Progress Bar */}
          <View style={{ height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: "hidden", marginBottom: 12 }}>
            <View style={{
              height: "100%",
              width: `${waterPercent}%`,
              backgroundColor: summary.hydrationStatus === "optimal" ? colors.success : colors.warning,
              borderRadius: 4,
            }} />
          </View>

          {/* Quick Add Buttons */}
          <View style={{ flexDirection: "row", gap: 8 }}>
            {[250, 500, 750].map((ml) => (
              <Pressable
                key={ml}
                onPress={() => handleAddWater(ml)}
                style={({ pressed }) => ({
                  flex: 1, paddingVertical: 10, borderRadius: 10,
                  backgroundColor: `${colors.primary}15`,
                  opacity: pressed ? 0.7 : 1,
                })}
              >
                <Text style={{ fontSize: 12, fontWeight: "700", color: colors.primary, textAlign: "center" }}>
                  +{ml}ml
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Calories Card */}
        <View style={{
          backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1,
          borderColor: colors.border, padding: 16, marginBottom: 16,
        }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
            <View>
              <Text style={{ fontSize: 13, color: colors.muted, fontWeight: "600" }}>CALORIES</Text>
              <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground, marginTop: 4 }}>
                {summary.totalCaloriesToday}
              </Text>
              <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>Goal: {calorieGoal} kcal</Text>
            </View>
          </View>

          {/* Progress Bar */}
          <View style={{ height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: "hidden" }}>
            <View style={{
              height: "100%",
              width: `${caloriePercent}%`,
              backgroundColor: colors.primary,
              borderRadius: 4,
            }} />
          </View>
        </View>

        {/* Tips Section */}
        <View style={{
          backgroundColor: `${colors.primary}08`, borderRadius: 16, borderWidth: 1,
          borderColor: `${colors.primary}20`, padding: 16,
        }}>
          <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
            Health Tips
          </Text>
          {[
            { icon: "😴", text: "Sleep 7-9 hours for better recovery and muscle growth" },
            { icon: "💧", text: "Drink 2-3 liters of water daily to stay hydrated" },
            { icon: "🥗", text: "Eat enough protein (0.8-1g per lb of body weight)" },
            { icon: "⏰", text: "Keep a consistent sleep schedule for better sleep quality" },
          ].map((tip, i) => (
            <View key={i} style={{ flexDirection: "row", gap: 10, marginBottom: i < 3 ? 12 : 0 }}>
              <Text style={{ fontSize: 16 }}>{tip.icon}</Text>
              <Text style={{ flex: 1, fontSize: 12, color: colors.muted, lineHeight: 18 }}>{tip.text}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
