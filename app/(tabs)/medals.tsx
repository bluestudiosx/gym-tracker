import {
  Dimensions,
  FlatList,
  Modal,
  Pressable,
  Text,
  View,
} from "react-native";
import { useState } from "react";

import { ScreenContainer } from "@/components/screen-container";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { useWorkout } from "@/lib/workout-context";
import { Medal } from "@/lib/types";
import { ALL_MEDALS } from "@/lib/medals";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_SIZE = (SCREEN_WIDTH - 40 - 16) / 3;

export default function MedalsScreen() {
  const colors = useDynamicColors();
  const { medals, stats, workouts } = useWorkout();
  const [selectedMedal, setSelectedMedal] = useState<Medal | null>(null);

  const earned = medals.filter((m) => m.earnedDate);
  const totalMedals = ALL_MEDALS.length;

  function getProgress(medal: Medal): number {
    const totalVolumeKg = workouts.reduce((sum, w) => sum + (w.totalVolumeKg || 0), 0);
    const totalExercises = workouts.reduce((sum, w) => sum + w.exercises.length, 0);
    switch (medal.criteria.type) {
      case "streak": return Math.min(stats.currentStreak / medal.criteria.target, 1);
      case "total_workouts": return Math.min(workouts.length / medal.criteria.target, 1);
      case "weekly_workouts": return Math.min(stats.workoutsThisWeek / medal.criteria.target, 1);
      case "total_volume": return Math.min(totalVolumeKg / medal.criteria.target, 1);
      case "exercises_logged": return Math.min(totalExercises / medal.criteria.target, 1);
      default: return 0;
    }
  }

  function getProgressText(medal: Medal): string {
    const totalVolumeKg = workouts.reduce((sum, w) => sum + (w.totalVolumeKg || 0), 0);
    const totalExercises = workouts.reduce((sum, w) => sum + w.exercises.length, 0);
    switch (medal.criteria.type) {
      case "streak": return `${stats.currentStreak} / ${medal.criteria.target} days`;
      case "total_workouts": return `${workouts.length} / ${medal.criteria.target} workouts`;
      case "weekly_workouts": return `${stats.workoutsThisWeek} / ${medal.criteria.target} this week`;
      case "total_volume": return `${Math.round(totalVolumeKg).toLocaleString()} / ${medal.criteria.target.toLocaleString()} kg`;
      case "exercises_logged": return `${totalExercises} / ${medal.criteria.target} exercises`;
      default: return "";
    }
  }

  const tierColor = (tier: string) =>
    tier === "gold" ? "#FFD700" : tier === "silver" ? "#C0C0C0" : "#CD7F32";

  const categories: Array<{ key: string; label: string }> = [
    { key: "consistency", label: "🔥 Consistency" },
    { key: "frequency", label: "📊 Frequency" },
    { key: "volume", label: "🏋️ Volume" },
  ];

  return (
    <ScreenContainer>
      <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 }}>
        <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground }}>Medals</Text>
        <Text style={{ fontSize: 14, color: colors.muted, marginTop: 4 }}>
          {earned.length} of {totalMedals} medals earned
        </Text>
        <View style={{ height: 6, backgroundColor: colors.border, borderRadius: 3, marginTop: 10, overflow: "hidden" }}>
          <View style={{
            height: "100%",
            width: `${(earned.length / totalMedals) * 100}%`,
            backgroundColor: colors.primary,
            borderRadius: 3,
          }} />
        </View>
      </View>

      <FlatList
        data={categories}
        keyExtractor={(item) => item.key}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item: { key: category, label } }) => {
          const categoryMedals = medals.filter((m) => m.category === category);
          return (
            <View style={{ marginBottom: 24 }}>
              <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
                {label}
              </Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {categoryMedals.map((medal) => {
                  const isEarned = !!medal.earnedDate;
                  const color = tierColor(medal.tier);
                  const progress = getProgress(medal);
                  return (
                    <Pressable
                      key={medal.id}
                      style={({ pressed }) => ({
                        width: CARD_SIZE,
                        borderRadius: 16,
                        padding: 12,
                        alignItems: "center",
                        backgroundColor: isEarned ? `${color}15` : colors.surface,
                        borderWidth: 2,
                        borderColor: isEarned ? color : colors.border,
                        opacity: pressed ? 0.8 : 1,
                      })}
                      onPress={() => setSelectedMedal(medal)}
                    >
                      <Text style={{ fontSize: 32, marginBottom: 6, opacity: isEarned ? 1 : 0.3 }}>
                        {medal.icon}
                      </Text>
                      <Text style={{
                        fontSize: 11, fontWeight: "700",
                        color: isEarned ? color : colors.muted,
                        textAlign: "center", lineHeight: 15,
                      }} numberOfLines={2}>
                        {medal.name}
                      </Text>
                      {isEarned && (
                        <View style={{ marginTop: 6, backgroundColor: color, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 }}>
                          <Text style={{ fontSize: 9, color: "#000", fontWeight: "800" }}>
                            {medal.tier.toUpperCase()}
                          </Text>
                        </View>
                      )}
                      {!isEarned && progress > 0 && (
                        <View style={{ width: "100%", height: 3, backgroundColor: colors.border, borderRadius: 2, marginTop: 6, overflow: "hidden" }}>
                          <View style={{ height: "100%", width: `${progress * 100}%`, backgroundColor: color, borderRadius: 2 }} />
                        </View>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </View>
          );
        }}
      />

      {selectedMedal && (
        <Modal transparent animationType="fade" visible>
          <Pressable
            style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center", padding: 32 }}
            onPress={() => setSelectedMedal(null)}
          >
            <Pressable
              style={{
                width: "100%",
                backgroundColor: colors.surface,
                borderRadius: 24,
                padding: 28,
                alignItems: "center",
                borderWidth: 2,
                borderColor: tierColor(selectedMedal.tier),
              }}
              onPress={(e) => e.stopPropagation()}
            >
              <Text style={{ fontSize: 56, marginBottom: 12 }}>{selectedMedal.icon}</Text>
              <Text style={{ fontSize: 11, fontWeight: "800", color: tierColor(selectedMedal.tier), letterSpacing: 2, marginBottom: 6 }}>
                {selectedMedal.tier.toUpperCase()} · {selectedMedal.category.toUpperCase()}
              </Text>
              <Text style={{ fontSize: 22, fontWeight: "800", color: colors.foreground, textAlign: "center", marginBottom: 8 }}>
                {selectedMedal.name}
              </Text>
              <Text style={{ fontSize: 15, color: colors.muted, textAlign: "center", lineHeight: 22, marginBottom: 20 }}>
                {selectedMedal.description}
              </Text>

              {!selectedMedal.earnedDate ? (
                <View style={{ width: "100%", marginBottom: 16 }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 6 }}>
                    <Text style={{ fontSize: 13, color: colors.muted, fontWeight: "600" }}>Progress</Text>
                    <Text style={{ fontSize: 13, color: colors.foreground, fontWeight: "700" }}>
                      {getProgressText(selectedMedal)}
                    </Text>
                  </View>
                  <View style={{ height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: "hidden" }}>
                    <View style={{
                      height: "100%",
                      width: `${getProgress(selectedMedal) * 100}%`,
                      backgroundColor: tierColor(selectedMedal.tier),
                      borderRadius: 4,
                    }} />
                  </View>
                </View>
              ) : (
                <View style={{
                  backgroundColor: `${tierColor(selectedMedal.tier)}20`,
                  borderRadius: 12,
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  marginBottom: 16,
                }}>
                  <Text style={{ fontSize: 14, color: tierColor(selectedMedal.tier), fontWeight: "700", textAlign: "center" }}>
                    🎉 Earned on {new Date(selectedMedal.earnedDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                  </Text>
                </View>
              )}

              <Pressable
                style={({ pressed }) => ({
                  backgroundColor: colors.primary,
                  borderRadius: 12,
                  paddingVertical: 12,
                  paddingHorizontal: 32,
                  opacity: pressed ? 0.85 : 1,
                })}
                onPress={() => setSelectedMedal(null)}
              >
                <Text style={{ color: "#FFFFFF", fontWeight: "700", fontSize: 15 }}>Close</Text>
              </Pressable>
            </Pressable>
          </Pressable>
        </Modal>
      )}
    </ScreenContainer>
  );
}
