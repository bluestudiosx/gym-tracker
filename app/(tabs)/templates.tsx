import { useEffect, useState } from "react";
import { Alert, FlatList, Pressable, Text, View, Platform } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { useWorkout } from "@/lib/workout-context";
import { getTemplates, saveTemplate, deleteTemplate } from "@/lib/storage";
import { generateId } from "@/lib/helpers";
import { WorkoutTemplate, Workout } from "@/lib/types";

export default function TemplatesScreen() {
  const colors = useDynamicColors();
  const { workouts } = useWorkout();
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTemplates();
  }, []);

  async function loadTemplates() {
    const t = await getTemplates();
    setTemplates(t);
    setLoading(false);
  }

  async function createTemplateFromWorkout(workout: Workout) {
    const template: WorkoutTemplate = {
      id: generateId(),
      name: workout.name,
      type: workout.type,
      exercises: workout.exercises.map((e) => ({
        name: e.name,
        muscleGroup: e.muscleGroup,
        setCount: e.sets.length,
      })),
      createdDate: new Date().toISOString(),
    };
    await saveTemplate(template);
    await loadTemplates();
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  async function handleDelete(id: string) {
    Alert.alert("Delete Template", "Are you sure you want to delete this template?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteTemplate(id);
          await loadTemplates();
        },
      },
    ]);
  }

  function handleUseTemplate(template: WorkoutTemplate) {
    // Navigate to new workout with template data encoded
    router.push({
      pathname: "/workout/new",
      params: { templateId: template.id, templateName: template.name, templateType: template.type, templateExercises: JSON.stringify(template.exercises) },
    } as never);
  }

  const gymWorkouts = workouts.filter((w) => w.type === "gym" && w.exercises.length > 0);
  const recentGymWorkouts = gymWorkouts.slice(0, 10);

  return (
    <ScreenContainer className="flex-1">
      <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 }}>
        <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground }}>
          Templates
        </Text>
        <Text style={{ fontSize: 14, color: colors.muted, marginTop: 4 }}>
          Save and reuse your favorite workout routines
        </Text>
      </View>

      <FlatList
        data={[...templates]}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
        ListHeaderComponent={
          <>
            {/* Saved Templates */}
            {templates.length > 0 && (
              <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 12, letterSpacing: 0.5 }}>
                SAVED TEMPLATES
              </Text>
            )}
          </>
        }
        renderItem={({ item }) => (
          <View style={{
            backgroundColor: colors.surface,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: colors.border,
            marginBottom: 12,
            overflow: "hidden",
          }}>
            <View style={{
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 16,
              paddingVertical: 14,
            }}>
              <View style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                backgroundColor: item.type === "gym" ? `${colors.primary}15` : `${colors.success}15`,
                alignItems: "center",
                justifyContent: "center",
                marginRight: 14,
              }}>
                <IconSymbol
                  name={item.type === "gym" ? "dumbbell.fill" : "figure.run"}
                  size={22}
                  color={item.type === "gym" ? colors.primary : colors.success}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground }}>
                  {item.name}
                </Text>
                <Text style={{ fontSize: 13, color: colors.muted, marginTop: 2 }}>
                  {item.exercises.length} exercises · {item.exercises.reduce((s, e) => s + e.setCount, 0)} sets
                </Text>
              </View>
            </View>

            {/* Exercise list */}
            <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
              {item.exercises.map((ex, i) => (
                <View key={i} style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingVertical: 6,
                  borderTopWidth: i === 0 ? 1 : 0,
                  borderTopColor: colors.border,
                }}>
                  <View style={{
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: colors.primary,
                    marginRight: 10,
                  }} />
                  <Text style={{ flex: 1, fontSize: 14, color: colors.foreground }}>
                    {ex.name}
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.muted }}>
                    {ex.setCount} sets
                  </Text>
                </View>
              ))}
            </View>

            {/* Actions */}
            <View style={{
              flexDirection: "row",
              borderTopWidth: 1,
              borderTopColor: colors.border,
            }}>
              <Pressable
                style={({ pressed }) => ({
                  flex: 1,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  paddingVertical: 14,
                  backgroundColor: pressed ? `${colors.primary}10` : "transparent",
                })}
                onPress={() => handleUseTemplate(item)}
              >
                <IconSymbol name="plus" size={16} color={colors.primary} />
                <Text style={{ fontSize: 14, fontWeight: "700", color: colors.primary }}>
                  Use Template
                </Text>
              </Pressable>
              <View style={{ width: 1, backgroundColor: colors.border }} />
              <Pressable
                style={({ pressed }) => ({
                  paddingHorizontal: 20,
                  alignItems: "center",
                  justifyContent: "center",
                  paddingVertical: 14,
                  backgroundColor: pressed ? `${colors.error}10` : "transparent",
                })}
                onPress={() => handleDelete(item.id)}
              >
                <IconSymbol name="trash" size={16} color={colors.error} />
              </Pressable>
            </View>
          </View>
        )}
        ListEmptyComponent={
          templates.length === 0 && !loading ? (
            <View style={{
              backgroundColor: colors.surface,
              borderRadius: 16,
              padding: 24,
              alignItems: "center",
              borderWidth: 1,
              borderColor: colors.border,
              marginBottom: 24,
            }}>
              <Text style={{ fontSize: 40, marginBottom: 12 }}>📋</Text>
              <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 6 }}>
                No Templates Yet
              </Text>
              <Text style={{ fontSize: 13, color: colors.muted, textAlign: "center", lineHeight: 20 }}>
                Save your favorite workouts as templates to quickly start them again.
              </Text>
            </View>
          ) : null
        }
        ListFooterComponent={
          recentGymWorkouts.length > 0 ? (
            <View style={{ marginTop: 12 }}>
              <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 12, letterSpacing: 0.5 }}>
                CREATE FROM RECENT WORKOUTS
              </Text>
              {recentGymWorkouts.map((workout) => (
                <Pressable
                  key={workout.id}
                  style={({ pressed }) => ({
                    flexDirection: "row",
                    alignItems: "center",
                    backgroundColor: pressed ? `${colors.primary}10` : colors.surface,
                    borderRadius: 14,
                    borderWidth: 1,
                    borderColor: colors.border,
                    padding: 14,
                    marginBottom: 8,
                  })}
                  onPress={() => createTemplateFromWorkout(workout)}
                >
                  <View style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    backgroundColor: `${colors.primary}12`,
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 12,
                  }}>
                    <IconSymbol name="dumbbell.fill" size={18} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 15, fontWeight: "600", color: colors.foreground }}>
                      {workout.name}
                    </Text>
                    <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>
                      {workout.exercises.length} exercises · {new Date(workout.date).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={{
                    backgroundColor: colors.primary,
                    borderRadius: 8,
                    paddingHorizontal: 10,
                    paddingVertical: 6,
                  }}>
                    <Text style={{ fontSize: 12, fontWeight: "700", color: "#FFFFFF" }}>Save</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          ) : null
        }
      />
    </ScreenContainer>
  );
}
