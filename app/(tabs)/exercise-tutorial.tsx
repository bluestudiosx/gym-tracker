import { ScrollView, Text, View, Pressable, FlatList } from "react-native";
import { useState } from "react";
import { router } from "expo-router";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { EXERCISE_TUTORIALS, ExerciseTutorial } from "@/lib/exercise-tutorials";

export default function ExerciseTutorialScreen() {
  const colors = useDynamicColors();
  const [selectedExercise, setSelectedExercise] = useState<ExerciseTutorial | null>(null);

  const exercises = Object.values(EXERCISE_TUTORIALS);

  if (selectedExercise) {
    return (
      <ScreenContainer>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 20 }}>
            <Pressable
              onPress={() => setSelectedExercise(null)}
              style={({ pressed }) => ({ padding: 4, marginRight: 12, opacity: pressed ? 0.6 : 1 })}
            >
              <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 24, fontWeight: "800", color: colors.foreground }}>{selectedExercise.name}</Text>
              <Text style={{ fontSize: 14, color: colors.muted, marginTop: 2 }}>{selectedExercise.muscleGroup}</Text>
            </View>
          </View>

          {/* Description */}
          <View style={{
            backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1,
            borderColor: colors.border, padding: 16, marginBottom: 16,
          }}>
            <Text style={{ fontSize: 15, color: colors.foreground, lineHeight: 22 }}>
              {selectedExercise.description}
            </Text>
          </View>

          {/* Target Muscles */}
          <View style={{ marginBottom: 16 }}>
            <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 10 }}>
              Target Muscles
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {selectedExercise.targetMuscles.map((muscle) => (
                <View key={muscle} style={{
                  paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
                  backgroundColor: `${colors.primary}15`, borderWidth: 1, borderColor: `${colors.primary}30`,
                }}>
                  <Text style={{ fontSize: 13, fontWeight: "600", color: colors.primary }}>{muscle}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Form Tips */}
          <View style={{
            backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1,
            borderColor: colors.border, padding: 16, marginBottom: 16,
          }}>
            <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
              Form Tips
            </Text>
            {selectedExercise.formTips.map((tip, i) => (
              <View key={i} style={{ flexDirection: "row", marginBottom: 10, gap: 10 }}>
                <View style={{
                  width: 24, height: 24, borderRadius: 12, backgroundColor: `${colors.success}20`,
                  alignItems: "center", justifyContent: "center", marginTop: 1,
                }}>
                  <Text style={{ fontSize: 12, fontWeight: "700", color: colors.success }}>{i + 1}</Text>
                </View>
                <Text style={{ flex: 1, fontSize: 14, color: colors.foreground, lineHeight: 20 }}>{tip}</Text>
              </View>
            ))}
          </View>

          {/* Common Mistakes */}
          <View style={{
            backgroundColor: `${colors.error}08`, borderRadius: 16, borderWidth: 1,
            borderColor: `${colors.error}20`, padding: 16,
          }}>
            <Text style={{ fontSize: 16, fontWeight: "700", color: colors.error, marginBottom: 12 }}>
              Common Mistakes
            </Text>
            {selectedExercise.commonMistakes.map((mistake, i) => (
              <View key={i} style={{ flexDirection: "row", marginBottom: 10, gap: 10 }}>
                <Text style={{ fontSize: 14, color: colors.error }}>✗</Text>
                <Text style={{ flex: 1, fontSize: 14, color: colors.foreground, lineHeight: 20 }}>{mistake}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View style={{ padding: 20, paddingBottom: 0 }}>
        <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground }}>Exercise Guide</Text>
        <Text style={{ fontSize: 14, color: colors.muted, marginTop: 4, marginBottom: 16 }}>
          Learn proper form for each exercise
        </Text>
      </View>

      <FlatList
        data={exercises}
        keyExtractor={(item) => item.name}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => setSelectedExercise(item)}
            style={({ pressed }) => ({
              flexDirection: "row", alignItems: "center", padding: 16,
              backgroundColor: pressed ? `${colors.primary}08` : colors.surface,
              borderRadius: 14, borderWidth: 1, borderColor: colors.border,
              marginBottom: 10,
            })}
          >
            <View style={{
              width: 44, height: 44, borderRadius: 12, backgroundColor: `${colors.primary}15`,
              alignItems: "center", justifyContent: "center", marginRight: 14,
            }}>
              <Text style={{ fontSize: 20 }}>🏋️</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground }}>{item.name}</Text>
              <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>{item.muscleGroup} · {item.targetMuscles.length} muscles</Text>
            </View>
            <IconSymbol name="chevron.right" size={18} color={colors.muted} />
          </Pressable>
        )}
      />
    </ScreenContainer>
  );
}
