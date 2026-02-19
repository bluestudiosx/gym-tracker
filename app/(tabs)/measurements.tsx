import { useState, useEffect, useCallback } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { BodyMeasurement } from "@/lib/types";
import { getMeasurements, saveMeasurement, deleteMeasurement } from "@/lib/storage";
import { generateId } from "@/lib/helpers";

export default function MeasurementsScreen() {
  const colors = useDynamicColors();
  const [measurements, setMeasurements] = useState<BodyMeasurement[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    const data = await getMeasurements();
    setMeasurements(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDelete = (id: string) => {
    Alert.alert("Delete Entry", "Remove this measurement?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteMeasurement(id);
          loadData();
        },
      },
    ]);
  };

  const latestWeight = measurements.length > 0 ? measurements[0].weight : null;
  const latestBodyFat = measurements.length > 0 ? measurements[0].bodyFat : null;

  // BMI calculation (using height from latest entry or default 170cm)
  const calcBMI = (weight: number, heightCm: number = 170) => {
    const heightM = heightCm / 100;
    return weight / (heightM * heightM);
  };

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { label: "Underweight", color: colors.warning };
    if (bmi < 25) return { label: "Normal", color: colors.success };
    if (bmi < 30) return { label: "Overweight", color: colors.warning };
    return { label: "Obese", color: colors.error };
  };

  // Weight trend (last 7 entries)
  const weightTrend = measurements
    .slice(0, 7)
    .reverse()
    .map((m) => m.weight);

  const maxWeight = Math.max(...weightTrend, 1);
  const minWeight = Math.min(...weightTrend, 0);
  const weightRange = maxWeight - minWeight || 1;

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 }}>
          <Text style={{ fontSize: 32, fontWeight: "800", color: colors.foreground }}>
            Body
          </Text>
          <Text style={{ fontSize: 15, color: colors.muted, marginTop: 4 }}>
            Track your body measurements and progress
          </Text>
        </View>

        {/* Quick Stats */}
        <View style={{ flexDirection: "row", paddingHorizontal: 20, gap: 12, marginBottom: 20 }}>
          <View style={{
            flex: 1,
            backgroundColor: colors.surface,
            borderRadius: 16,
            padding: 16,
            borderWidth: 1,
            borderColor: colors.border,
          }}>
            <IconSymbol name="scalemass.fill" size={22} color={colors.primary} />
            <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground, marginTop: 8 }}>
              {latestWeight ? `${latestWeight}` : "--"}
            </Text>
            <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>kg</Text>
          </View>
          <View style={{
            flex: 1,
            backgroundColor: colors.surface,
            borderRadius: 16,
            padding: 16,
            borderWidth: 1,
            borderColor: colors.border,
          }}>
            <IconSymbol name="heart.fill" size={22} color={colors.error} />
            <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground, marginTop: 8 }}>
              {latestBodyFat ? `${latestBodyFat}%` : "--%"}
            </Text>
            <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>Body Fat</Text>
          </View>
          {latestWeight && (
            <View style={{
              flex: 1,
              backgroundColor: colors.surface,
              borderRadius: 16,
              padding: 16,
              borderWidth: 1,
              borderColor: colors.border,
            }}>
              <IconSymbol name="chart.bar.fill" size={22} color={colors.success} />
              {(() => {
                const bmi = calcBMI(latestWeight);
                const cat = getBMICategory(bmi);
                return (
                  <>
                    <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground, marginTop: 8 }}>
                      {bmi.toFixed(1)}
                    </Text>
                    <Text style={{ fontSize: 12, color: cat.color, fontWeight: "600", marginTop: 2 }}>
                      BMI · {cat.label}
                    </Text>
                  </>
                );
              })()}
            </View>
          )}
        </View>

        {/* Weight Trend Chart */}
        {weightTrend.length >= 2 && (
          <View style={{
            marginHorizontal: 20,
            marginBottom: 20,
            backgroundColor: colors.surface,
            borderRadius: 16,
            padding: 16,
            borderWidth: 1,
            borderColor: colors.border,
          }}>
            <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
              Weight Trend
            </Text>
            <View style={{ height: 120, flexDirection: "row", alignItems: "flex-end", gap: 4 }}>
              {weightTrend.map((w, i) => {
                const height = ((w - minWeight) / weightRange) * 100 + 10;
                return (
                  <View key={i} style={{ flex: 1, alignItems: "center" }}>
                    <Text style={{ fontSize: 9, color: colors.muted, marginBottom: 4 }}>
                      {w.toFixed(1)}
                    </Text>
                    <View
                      style={{
                        width: "80%",
                        height,
                        backgroundColor: i === weightTrend.length - 1 ? colors.primary : `${colors.primary}60`,
                        borderRadius: 6,
                      }}
                    />
                  </View>
                );
              })}
            </View>
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8 }}>
              <Text style={{ fontSize: 10, color: colors.muted }}>Oldest</Text>
              <Text style={{ fontSize: 10, color: colors.muted }}>Latest</Text>
            </View>
          </View>
        )}

        {/* BMI Scale */}
        {latestWeight && (
          <View style={{
            marginHorizontal: 20,
            marginBottom: 20,
            backgroundColor: colors.surface,
            borderRadius: 16,
            padding: 16,
            borderWidth: 1,
            borderColor: colors.border,
          }}>
            <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
              BMI Scale
            </Text>
            <View style={{ flexDirection: "row", height: 12, borderRadius: 6, overflow: "hidden" }}>
              <View style={{ flex: 18.5, backgroundColor: "#3B82F6" }} />
              <View style={{ flex: 6.5, backgroundColor: "#22C55E" }} />
              <View style={{ flex: 5, backgroundColor: "#F59E0B" }} />
              <View style={{ flex: 10, backgroundColor: "#EF4444" }} />
            </View>
            <View style={{ flexDirection: "row", marginTop: 6 }}>
              <Text style={{ flex: 18.5, fontSize: 9, color: colors.muted }}>Under</Text>
              <Text style={{ flex: 6.5, fontSize: 9, color: colors.muted }}>Normal</Text>
              <Text style={{ flex: 5, fontSize: 9, color: colors.muted }}>Over</Text>
              <Text style={{ flex: 10, fontSize: 9, color: colors.muted, textAlign: "right" }}>Obese</Text>
            </View>
            {(() => {
              const bmi = calcBMI(latestWeight);
              const position = Math.min(Math.max((bmi - 15) / 25, 0), 1) * 100;
              return (
                <View style={{ marginTop: 4 }}>
                  <View style={{ position: "relative", height: 16 }}>
                    <View style={{
                      position: "absolute",
                      left: `${position}%`,
                      top: 0,
                      width: 2,
                      height: 16,
                      backgroundColor: colors.foreground,
                      borderRadius: 1,
                      marginLeft: -1,
                    }} />
                  </View>
                </View>
              );
            })()}
          </View>
        )}

        {/* Measurement History */}
        <View style={{ paddingHorizontal: 20 }}>
          <Text style={{ fontSize: 18, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
            History
          </Text>
          {measurements.length === 0 && !loading && (
            <View style={{
              backgroundColor: colors.surface,
              borderRadius: 16,
              padding: 32,
              alignItems: "center",
              borderWidth: 1,
              borderColor: colors.border,
            }}>
              <IconSymbol name="scalemass.fill" size={40} color={colors.muted} />
              <Text style={{ fontSize: 16, fontWeight: "600", color: colors.muted, marginTop: 12 }}>
                No measurements yet
              </Text>
              <Text style={{ fontSize: 13, color: colors.muted, marginTop: 4, textAlign: "center" }}>
                Tap + to log your first body measurement
              </Text>
            </View>
          )}
          {measurements.map((m) => (
            <View key={m.id} style={{
              backgroundColor: colors.surface,
              borderRadius: 14,
              padding: 16,
              marginBottom: 10,
              borderWidth: 1,
              borderColor: colors.border,
            }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground }}>
                  {new Date(m.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </Text>
                <Pressable
                  onPress={() => handleDelete(m.id)}
                  style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1, padding: 4 })}
                >
                  <IconSymbol name="trash" size={16} color={colors.error} />
                </Pressable>
              </View>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16, marginTop: 10 }}>
                <View>
                  <Text style={{ fontSize: 11, color: colors.muted }}>Weight</Text>
                  <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground }}>{m.weight} kg</Text>
                </View>
                {m.bodyFat !== undefined && m.bodyFat > 0 && (
                  <View>
                    <Text style={{ fontSize: 11, color: colors.muted }}>Body Fat</Text>
                    <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground }}>{m.bodyFat}%</Text>
                  </View>
                )}
                {m.chest !== undefined && m.chest > 0 && (
                  <View>
                    <Text style={{ fontSize: 11, color: colors.muted }}>Chest</Text>
                    <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground }}>{m.chest} cm</Text>
                  </View>
                )}
                {m.arms !== undefined && m.arms > 0 && (
                  <View>
                    <Text style={{ fontSize: 11, color: colors.muted }}>Arms</Text>
                    <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground }}>{m.arms} cm</Text>
                  </View>
                )}
                {m.waist !== undefined && m.waist > 0 && (
                  <View>
                    <Text style={{ fontSize: 11, color: colors.muted }}>Waist</Text>
                    <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground }}>{m.waist} cm</Text>
                  </View>
                )}
                {m.legs !== undefined && m.legs > 0 && (
                  <View>
                    <Text style={{ fontSize: 11, color: colors.muted }}>Legs</Text>
                    <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground }}>{m.legs} cm</Text>
                  </View>
                )}
              </View>
              {m.notes && (
                <Text style={{ fontSize: 13, color: colors.muted, marginTop: 8, fontStyle: "italic" }}>
                  {m.notes}
                </Text>
              )}
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Add Button */}
      <Pressable
        style={({ pressed }) => ({
          position: "absolute",
          bottom: 24,
          right: 20,
          backgroundColor: colors.primary,
          width: 56,
          height: 56,
          borderRadius: 28,
          alignItems: "center",
          justifyContent: "center",
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 6,
          opacity: pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.95 : 1 }],
        })}
        onPress={() => setShowAddModal(true)}
      >
        <IconSymbol name="plus" size={28} color="#FFFFFF" />
      </Pressable>

      <AddMeasurementModal
        visible={showAddModal}
        colors={colors}
        onClose={() => setShowAddModal(false)}
        onSave={async (m) => {
          await saveMeasurement(m);
          setShowAddModal(false);
          loadData();
        }}
      />
    </ScreenContainer>
  );
}

function AddMeasurementModal({
  visible,
  colors,
  onClose,
  onSave,
}: {
  visible: boolean;
  colors: any;
  onClose: () => void;
  onSave: (m: BodyMeasurement) => void;
}) {
  const [weight, setWeight] = useState("");
  const [bodyFat, setBodyFat] = useState("");
  const [chest, setChest] = useState("");
  const [arms, setArms] = useState("");
  const [waist, setWaist] = useState("");
  const [legs, setLeg] = useState("");
  const [notes, setNotes] = useState("");

  const handleSave = () => {
    if (!weight.trim()) {
      Alert.alert("Required", "Please enter your weight.");
      return;
    }
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const measurement: BodyMeasurement = {
      id: generateId(),
      date: new Date().toISOString(),
      weight: parseFloat(weight) || 0,
      bodyFat: parseFloat(bodyFat) || undefined,
      chest: parseFloat(chest) || undefined,
      arms: parseFloat(arms) || undefined,
      waist: parseFloat(waist) || undefined,
      legs: parseFloat(legs) || undefined,
      notes: notes.trim() || undefined,
    };

    onSave(measurement);
    // Reset form
    setWeight("");
    setBodyFat("");
    setChest("");
    setArms("");
    setWaist("");
    setLeg("");
    setNotes("");
  };

  const inputStyle = {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.foreground,
    fontWeight: "600" as const,
    textAlign: "center" as const,
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: 16,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        }}>
          <Text style={{ flex: 1, fontSize: 20, fontWeight: "800", color: colors.foreground }}>
            Log Measurement
          </Text>
          <Pressable onPress={onClose}>
            <IconSymbol name="xmark.circle.fill" size={28} color={colors.muted} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          {/* Weight (required) */}
          <View style={{ marginBottom: 20 }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 8, letterSpacing: 0.5 }}>
              WEIGHT (KG) *
            </Text>
            <TextInput
              value={weight}
              onChangeText={setWeight}
              placeholder="0.0"
              placeholderTextColor={colors.muted}
              keyboardType="decimal-pad"
              style={{ ...inputStyle, fontSize: 24 }}
              returnKeyType="done"
            />
          </View>

          {/* Body Fat */}
          <View style={{ marginBottom: 20 }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 8, letterSpacing: 0.5 }}>
              BODY FAT (%)
            </Text>
            <TextInput
              value={bodyFat}
              onChangeText={setBodyFat}
              placeholder="Optional"
              placeholderTextColor={colors.muted}
              keyboardType="decimal-pad"
              style={inputStyle}
              returnKeyType="done"
            />
          </View>

          {/* Body Measurements Grid */}
          <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 8, letterSpacing: 0.5 }}>
            MEASUREMENTS (CM)
          </Text>
          <View style={{ flexDirection: "row", gap: 12, marginBottom: 12 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 12, color: colors.muted, marginBottom: 4 }}>Chest</Text>
              <TextInput
                value={chest}
                onChangeText={setChest}
                placeholder="--"
                placeholderTextColor={colors.muted}
                keyboardType="decimal-pad"
                style={inputStyle}
                returnKeyType="done"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 12, color: colors.muted, marginBottom: 4 }}>Arms</Text>
              <TextInput
                value={arms}
                onChangeText={setArms}
                placeholder="--"
                placeholderTextColor={colors.muted}
                keyboardType="decimal-pad"
                style={inputStyle}
                returnKeyType="done"
              />
            </View>
          </View>
          <View style={{ flexDirection: "row", gap: 12, marginBottom: 20 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 12, color: colors.muted, marginBottom: 4 }}>Waist</Text>
              <TextInput
                value={waist}
                onChangeText={setWaist}
                placeholder="--"
                placeholderTextColor={colors.muted}
                keyboardType="decimal-pad"
                style={inputStyle}
                returnKeyType="done"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 12, color: colors.muted, marginBottom: 4 }}>Legs</Text>
              <TextInput
                value={legs}
                onChangeText={setLeg}
                placeholder="--"
                placeholderTextColor={colors.muted}
                keyboardType="decimal-pad"
                style={inputStyle}
                returnKeyType="done"
              />
            </View>
          </View>

          {/* Notes */}
          <View style={{ marginBottom: 20 }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 8, letterSpacing: 0.5 }}>
              NOTES
            </Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="How are you feeling?"
              placeholderTextColor={colors.muted}
              multiline
              numberOfLines={3}
              style={{
                ...inputStyle,
                textAlign: "left",
                minHeight: 80,
                textAlignVertical: "top",
              }}
            />
          </View>

          {/* Save Button */}
          <Pressable
            style={({ pressed }) => ({
              backgroundColor: colors.primary,
              borderRadius: 16,
              paddingVertical: 18,
              alignItems: "center",
              opacity: pressed ? 0.85 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            })}
            onPress={handleSave}
          >
            <Text style={{ fontSize: 17, fontWeight: "700", color: "#FFFFFF" }}>
              Save Measurement
            </Text>
          </Pressable>
        </ScrollView>
      </View>
    </Modal>
  );
}
