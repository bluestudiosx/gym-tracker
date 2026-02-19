import {
  Alert,
  FlatList,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useRef, useState } from "react";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { RestTimerModal } from "@/components/rest-timer-modal";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { useWorkout } from "@/lib/workout-context";
import { calcWorkoutVolume, generateId } from "@/lib/helpers";
import { Exercise, EXERCISE_TEMPLATES, WORKOUT_TEMPLATES, WorkoutSet, WorkoutType, STROKE_TYPES } from "@/lib/types";

const RUNNING_TEMPLATES = [
  "Easy Run", "Long Run", "Interval Training", "Tempo Run", "Recovery Run",
  "Trail Run", "Sprint Session", "Fartlek Run", "Hill Repeats", "5K Run", "10K Run", "Half Marathon",
];

const SWIMMING_TEMPLATES = [
  "Freestyle Session", "Backstroke Practice", "Breaststroke Drills", "Butterfly Sets",
  "Medley Mix", "Endurance Swim", "Sprint Laps", "Technique Focus", "Open Water Sim", "Recovery Swim",
];

const CYCLING_TEMPLATES = [
  "Easy Ride", "Long Ride", "Hill Climb", "Interval Training", "Recovery Ride",
  "Time Trial", "Sprint Session", "Endurance Ride", "Commute", "Mountain Bike",
];

const WORKOUT_TYPE_CONFIG: Record<WorkoutType, { label: string; icon: string; color: string; emoji: string }> = {
  gym: { label: "Gym", icon: "dumbbell.fill", color: "#EF4444", emoji: "🏋️" },
  running: { label: "Running", icon: "figure.run", color: "#22C55E", emoji: "🏃" },
  swimming: { label: "Swimming", icon: "figure.pool.swim", color: "#3B82F6", emoji: "🏊" },
  cycling: { label: "Cycling", icon: "bicycle", color: "#F59E0B", emoji: "🚴" },
};

export default function NewWorkoutScreen() {
  const colors = useDynamicColors();
  const { addOrUpdateWorkout, weightUnit } = useWorkout();

  const [workoutType, setWorkoutType] = useState<WorkoutType>("gym");
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [photoUris, setPhotoUris] = useState<string[]>([]);
  const [showNameSuggestions, setShowNameSuggestions] = useState(false);
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showRestTimer, setShowRestTimer] = useState(false);
  const [rating, setRating] = useState(0);

  // Running-specific state
  const [distance, setDistance] = useState("");
  const [runDuration, setRunDuration] = useState({ hours: "", minutes: "", seconds: "" });

  // Swimming-specific state
  const [laps, setLaps] = useState("");
  const [poolLength, setPoolLength] = useState("25");
  const [strokeType, setStrokeType] = useState<string>("freestyle");

  // Cycling-specific state
  const [cyclingDistance, setCyclingDistance] = useState("");
  const [avgSpeed, setAvgSpeed] = useState("");
  const [maxSpeed, setMaxSpeed] = useState("");
  const [cyclingElevation, setCyclingElevation] = useState("");
  const [cadence, setCadence] = useState("");

  // Timer
  const [elapsed, setElapsed] = useState(0);
  const startTimeRef = useRef(Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatElapsed = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  const getTemplates = () => {
    switch (workoutType) {
      case "gym": return WORKOUT_TEMPLATES;
      case "running": return RUNNING_TEMPLATES;
      case "swimming": return SWIMMING_TEMPLATES;
      case "cycling": return CYCLING_TEMPLATES;
    }
  };

  const nameSuggestions = getTemplates().filter((t) =>
    name ? t.toLowerCase().includes(name.toLowerCase()) : true
  ).slice(0, 5);

  const calcPace = () => {
    const dist = parseFloat(distance) || 0;
    const totalSec = (parseInt(runDuration.hours) || 0) * 3600 + (parseInt(runDuration.minutes) || 0) * 60 + (parseInt(runDuration.seconds) || 0);
    if (dist > 0 && totalSec > 0) {
      const paceMinPerKm = totalSec / 60 / dist;
      const paceMins = Math.floor(paceMinPerKm);
      const paceSecs = Math.round((paceMinPerKm - paceMins) * 60);
      return `${paceMins}:${String(paceSecs).padStart(2, "0")} /km`;
    }
    return "--:-- /km";
  };

  const calcSwimPace = () => {
    const numLaps = parseInt(laps) || 0;
    const pool = parseInt(poolLength) || 25;
    const swimDist = numLaps * pool;
    const totalSec = (parseInt(runDuration.hours) || 0) * 3600 + (parseInt(runDuration.minutes) || 0) * 60 + (parseInt(runDuration.seconds) || 0);
    if (swimDist > 0 && totalSec > 0) {
      const pacePer100m = totalSec / (swimDist / 100);
      const mins = Math.floor(pacePer100m / 60);
      const secs = Math.round(pacePer100m % 60);
      return `${mins}:${String(secs).padStart(2, "0")} /100m`;
    }
    return "--:-- /100m";
  };

  async function pickImage(fromCamera: boolean) {
    try {
      let result;
      if (fromCamera) {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) return;
        result = await ImagePicker.launchCameraAsync({ mediaTypes: "images" as any, quality: 0.8, allowsEditing: true, aspect: [4, 3] });
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) return;
        result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: "images" as any, quality: 0.8, allowsMultipleSelection: true, selectionLimit: 10 });
      }
      if (!result.canceled) {
        const uris = (result.assets ?? []).map((a: { uri: string }) => a.uri);
        setPhotoUris((prev) => [...prev, ...uris]);
      }
    } catch (e) {
      console.error("Image pick error:", e);
    }
  }

  function showPhotoPicker() {
    Alert.alert("Add Photo", "Choose a source", [
      { text: "Camera", onPress: () => pickImage(true) },
      { text: "Photo Library", onPress: () => pickImage(false) },
      { text: "Cancel", style: "cancel" },
    ]);
  }

  function addExercise(exerciseName: string, muscleGroup: string) {
    const newExercise: Exercise = {
      id: generateId(),
      name: exerciseName,
      muscleGroup,
      sets: [{ id: generateId(), weight: 0, reps: 0, unit: weightUnit, completed: false }],
    };
    setExercises((prev) => [...prev, newExercise]);
    setShowExercisePicker(false);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

  function addSet(exerciseId: string) {
    setExercises((prev) =>
      prev.map((ex) =>
        ex.id === exerciseId
          ? { ...ex, sets: [...ex.sets, { id: generateId(), weight: 0, reps: 0, unit: weightUnit, completed: false }] }
          : ex
      )
    );
  }

  function updateSet(exerciseId: string, setId: string, field: keyof WorkoutSet, value: string | boolean | number) {
    setExercises((prev) =>
      prev.map((ex) =>
        ex.id === exerciseId
          ? { ...ex, sets: ex.sets.map((s) => (s.id === setId ? { ...s, [field]: value } : s)) }
          : ex
      )
    );
  }

  function removeSet(exerciseId: string, setId: string) {
    setExercises((prev) =>
      prev.map((ex) =>
        ex.id === exerciseId ? { ...ex, sets: ex.sets.filter((s) => s.id !== setId) } : ex
      )
    );
  }

  function removeExercise(id: string) {
    setExercises((prev) => prev.filter((ex) => ex.id !== id));
  }

  async function handleFinish() {
    const typeLabel = WORKOUT_TYPE_CONFIG[workoutType].label;

    if (workoutType === "gym") {
      if (!name.trim() && exercises.length === 0) {
        Alert.alert("Empty Workout", "Please add a name or at least one exercise.");
        return;
      }
    } else if (workoutType === "running") {
      if (!name.trim() && !distance) {
        Alert.alert("Empty Run", "Please add a name or distance.");
        return;
      }
    } else if (workoutType === "swimming") {
      if (!name.trim() && !laps) {
        Alert.alert("Empty Swim", "Please add a name or number of laps.");
        return;
      }
    } else if (workoutType === "cycling") {
      if (!name.trim() && !cyclingDistance) {
        Alert.alert("Empty Ride", "Please add a name or distance.");
        return;
      }
    }

    setSaving(true);
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const totalDurSec = (parseInt(runDuration.hours) || 0) * 3600 + (parseInt(runDuration.minutes) || 0) * 60 + (parseInt(runDuration.seconds) || 0);
    const dist = parseFloat(distance) || 0;
    const avgPace = dist > 0 && totalDurSec > 0 ? totalDurSec / 60 / dist : undefined;

    const numLaps = parseInt(laps) || 0;
    const pool = parseInt(poolLength) || 25;
    const swimDist = numLaps * pool;
    const swimPace = swimDist > 0 && totalDurSec > 0 ? totalDurSec / (swimDist / 100) : undefined;

    const workout = {
      id: generateId(),
      name: name.trim() || typeLabel + " Workout",
      date: new Date().toISOString(),
      durationSeconds: (workoutType !== "gym" && totalDurSec > 0) ? totalDurSec : elapsed,
      exercises,
      notes: notes.trim(),
      photoUris,
      totalVolumeKg: calcWorkoutVolume(exercises),
      type: workoutType,
      rating: rating > 0 ? rating : undefined,
      // Running
      distance: workoutType === "running" ? dist : undefined,
      avgPace: workoutType === "running" ? avgPace : undefined,
      // Swimming
      laps: workoutType === "swimming" ? numLaps : undefined,
      poolLength: workoutType === "swimming" ? pool : undefined,
      strokeType: workoutType === "swimming" ? (strokeType as any) : undefined,
      swimDistance: workoutType === "swimming" ? swimDist : undefined,
      avgPacePer100m: workoutType === "swimming" ? swimPace : undefined,
      // Cycling
      cyclingDistance: workoutType === "cycling" ? (parseFloat(cyclingDistance) || 0) : undefined,
      avgSpeed: workoutType === "cycling" ? (parseFloat(avgSpeed) || undefined) : undefined,
      maxSpeed: workoutType === "cycling" ? (parseFloat(maxSpeed) || undefined) : undefined,
      cyclingElevation: workoutType === "cycling" ? (parseFloat(cyclingElevation) || undefined) : undefined,
      cadence: workoutType === "cycling" ? (parseInt(cadence) || undefined) : undefined,
    };

    await addOrUpdateWorkout(workout);
    setSaving(false);
    router.replace(`/workout/${workout.id}` as never);
  }

  function handleClose() {
    if (exercises.length > 0 || name.trim() || distance || laps || cyclingDistance) {
      Alert.alert("Discard Workout?", "All progress will be lost.", [
        { text: "Keep Going", style: "cancel" },
        { text: "Discard", style: "destructive", onPress: () => router.back() },
      ]);
    } else {
      router.back();
    }
  }

  const typeConfig = WORKOUT_TYPE_CONFIG[workoutType];

  return (
    <ScreenContainer edges={["top", "left", "right"]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        {/* Header */}
        <View style={{
          flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingVertical: 14,
          borderBottomWidth: 1, borderBottomColor: colors.border,
        }}>
          <Pressable onPress={handleClose} style={{ padding: 4, marginRight: 12 }}>
            <IconSymbol name="xmark" size={22} color={colors.foreground} />
          </Pressable>
          <Text style={{ flex: 1, fontSize: 18, fontWeight: "700", color: colors.foreground }}>
            New {typeConfig.label} Workout
          </Text>
          <View style={{
            backgroundColor: `${colors.primary}18`, paddingHorizontal: 12, paddingVertical: 6,
            borderRadius: 20, flexDirection: "row", alignItems: "center", gap: 6,
          }}>
            <IconSymbol name="stopwatch.fill" size={14} color={colors.primary} />
            <Text style={{ fontSize: 15, fontWeight: "700", color: colors.primary, fontVariant: ["tabular-nums"] }}>
              {formatElapsed(elapsed)}
            </Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 140 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {/* Workout Type Toggle - 4 buttons in 2x2 grid */}
          <View style={{ marginBottom: 20 }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 8, letterSpacing: 0.5 }}>
              WORKOUT TYPE
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
              {(["gym", "running", "swimming", "cycling"] as WorkoutType[]).map((type) => {
                const cfg = WORKOUT_TYPE_CONFIG[type];
                const isActive = workoutType === type;
                return (
                  <Pressable
                    key={type}
                    style={({ pressed }) => ({
                      flex: 1,
                      minWidth: "45%",
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      paddingVertical: 14,
                      borderRadius: 14,
                      borderWidth: 2,
                      borderColor: isActive ? cfg.color : colors.border,
                      backgroundColor: isActive ? `${cfg.color}15` : colors.surface,
                      opacity: pressed ? 0.8 : 1,
                    })}
                    onPress={() => {
                      setWorkoutType(type);
                      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                  >
                    <IconSymbol name={cfg.icon as any} size={22} color={isActive ? cfg.color : colors.muted} />
                    <Text style={{ fontSize: 15, fontWeight: "700", color: isActive ? cfg.color : colors.muted }}>
                      {cfg.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Workout Name */}
          <View style={{ marginBottom: 20 }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 8, letterSpacing: 0.5 }}>
              {typeConfig.label.toUpperCase()} NAME
            </Text>
            <TextInput
              value={name}
              onChangeText={(t) => { setName(t); setShowNameSuggestions(true); }}
              onFocus={() => setShowNameSuggestions(true)}
              onBlur={() => setTimeout(() => setShowNameSuggestions(false), 150)}
              placeholder={`e.g. ${getTemplates()[0]}, ${getTemplates()[1]}...`}
              placeholderTextColor={colors.muted}
              style={{
                backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.border,
                paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, color: colors.foreground, fontWeight: "600",
              }}
              returnKeyType="done"
            />
            {showNameSuggestions && nameSuggestions.length > 0 && (
              <View style={{ backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.border, marginTop: 4, overflow: "hidden" }}>
                {nameSuggestions.map((s) => (
                  <Pressable
                    key={s}
                    style={({ pressed }) => ({
                      paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border,
                      backgroundColor: pressed ? colors.background : colors.surface,
                    })}
                    onPress={() => { setName(s); setShowNameSuggestions(false); Keyboard.dismiss(); }}
                  >
                    <Text style={{ fontSize: 15, color: colors.foreground }}>{s}</Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>

          {/* ─── Running Fields ─── */}
          {workoutType === "running" && (
            <>
              <View style={{ marginBottom: 20 }}>
                <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 8, letterSpacing: 0.5 }}>DISTANCE (KM)</Text>
                <TextInput
                  value={distance} onChangeText={setDistance} placeholder="0.0" placeholderTextColor={colors.muted}
                  keyboardType="decimal-pad" returnKeyType="done"
                  style={{ backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 16, paddingVertical: 14, fontSize: 24, color: colors.foreground, fontWeight: "700", textAlign: "center" }}
                />
              </View>
              <DurationInput runDuration={runDuration} setRunDuration={setRunDuration} colors={colors} />
              <View style={{ backgroundColor: `${WORKOUT_TYPE_CONFIG.running.color}12`, borderRadius: 14, padding: 16, marginBottom: 20, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 }}>
                <IconSymbol name="bolt.fill" size={20} color={WORKOUT_TYPE_CONFIG.running.color} />
                <Text style={{ fontSize: 13, fontWeight: "600", color: colors.muted }}>Avg Pace:</Text>
                <Text style={{ fontSize: 20, fontWeight: "800", color: WORKOUT_TYPE_CONFIG.running.color }}>{calcPace()}</Text>
              </View>
            </>
          )}

          {/* ─── Swimming Fields ─── */}
          {workoutType === "swimming" && (
            <>
              <View style={{ marginBottom: 20 }}>
                <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 8, letterSpacing: 0.5 }}>STROKE TYPE</Text>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                  {STROKE_TYPES.map((stroke) => (
                    <Pressable
                      key={stroke}
                      style={({ pressed }) => ({
                        paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20,
                        borderWidth: 2,
                        borderColor: strokeType === stroke ? "#3B82F6" : colors.border,
                        backgroundColor: strokeType === stroke ? "#3B82F615" : colors.surface,
                        opacity: pressed ? 0.8 : 1,
                      })}
                      onPress={() => setStrokeType(stroke)}
                    >
                      <Text style={{ fontSize: 14, fontWeight: "600", color: strokeType === stroke ? "#3B82F6" : colors.muted, textTransform: "capitalize" }}>
                        {stroke}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View style={{ flexDirection: "row", gap: 12, marginBottom: 20 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 8, letterSpacing: 0.5 }}>LAPS</Text>
                  <TextInput
                    value={laps} onChangeText={setLaps} placeholder="0" placeholderTextColor={colors.muted}
                    keyboardType="number-pad" returnKeyType="done"
                    style={{ backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 16, paddingVertical: 14, fontSize: 24, color: colors.foreground, fontWeight: "700", textAlign: "center" }}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 8, letterSpacing: 0.5 }}>POOL (M)</Text>
                  <View style={{ flexDirection: "row", gap: 8 }}>
                    {["25", "50"].map((len) => (
                      <Pressable
                        key={len}
                        style={({ pressed }) => ({
                          flex: 1, paddingVertical: 14, borderRadius: 12, borderWidth: 2, alignItems: "center",
                          borderColor: poolLength === len ? "#3B82F6" : colors.border,
                          backgroundColor: poolLength === len ? "#3B82F615" : colors.surface,
                          opacity: pressed ? 0.8 : 1,
                        })}
                        onPress={() => setPoolLength(len)}
                      >
                        <Text style={{ fontSize: 18, fontWeight: "700", color: poolLength === len ? "#3B82F6" : colors.muted }}>{len}m</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              </View>

              <DurationInput runDuration={runDuration} setRunDuration={setRunDuration} colors={colors} />

              {/* Swim Distance & Pace Display */}
              <View style={{ flexDirection: "row", gap: 12, marginBottom: 20 }}>
                <View style={{ flex: 1, backgroundColor: `#3B82F612`, borderRadius: 14, padding: 16, alignItems: "center" }}>
                  <Text style={{ fontSize: 11, fontWeight: "600", color: colors.muted, marginBottom: 4 }}>DISTANCE</Text>
                  <Text style={{ fontSize: 20, fontWeight: "800", color: "#3B82F6" }}>
                    {(parseInt(laps) || 0) * (parseInt(poolLength) || 25)}m
                  </Text>
                </View>
                <View style={{ flex: 1, backgroundColor: `#3B82F612`, borderRadius: 14, padding: 16, alignItems: "center" }}>
                  <Text style={{ fontSize: 11, fontWeight: "600", color: colors.muted, marginBottom: 4 }}>PACE</Text>
                  <Text style={{ fontSize: 20, fontWeight: "800", color: "#3B82F6" }}>{calcSwimPace()}</Text>
                </View>
              </View>
            </>
          )}

          {/* ─── Cycling Fields ─── */}
          {workoutType === "cycling" && (
            <>
              <View style={{ marginBottom: 20 }}>
                <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 8, letterSpacing: 0.5 }}>DISTANCE (KM)</Text>
                <TextInput
                  value={cyclingDistance} onChangeText={setCyclingDistance} placeholder="0.0" placeholderTextColor={colors.muted}
                  keyboardType="decimal-pad" returnKeyType="done"
                  style={{ backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 16, paddingVertical: 14, fontSize: 24, color: colors.foreground, fontWeight: "700", textAlign: "center" }}
                />
              </View>

              <DurationInput runDuration={runDuration} setRunDuration={setRunDuration} colors={colors} />

              <View style={{ flexDirection: "row", gap: 12, marginBottom: 20 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 8, letterSpacing: 0.5 }}>AVG SPEED (KM/H)</Text>
                  <TextInput
                    value={avgSpeed} onChangeText={setAvgSpeed} placeholder="0.0" placeholderTextColor={colors.muted}
                    keyboardType="decimal-pad" returnKeyType="done"
                    style={{ backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 16, paddingVertical: 14, fontSize: 18, color: colors.foreground, fontWeight: "700", textAlign: "center" }}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 8, letterSpacing: 0.5 }}>MAX SPEED (KM/H)</Text>
                  <TextInput
                    value={maxSpeed} onChangeText={setMaxSpeed} placeholder="0.0" placeholderTextColor={colors.muted}
                    keyboardType="decimal-pad" returnKeyType="done"
                    style={{ backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 16, paddingVertical: 14, fontSize: 18, color: colors.foreground, fontWeight: "700", textAlign: "center" }}
                  />
                </View>
              </View>

              <View style={{ flexDirection: "row", gap: 12, marginBottom: 20 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 8, letterSpacing: 0.5 }}>ELEVATION (M)</Text>
                  <TextInput
                    value={cyclingElevation} onChangeText={setCyclingElevation} placeholder="0" placeholderTextColor={colors.muted}
                    keyboardType="number-pad" returnKeyType="done"
                    style={{ backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 16, paddingVertical: 14, fontSize: 18, color: colors.foreground, fontWeight: "700", textAlign: "center" }}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 8, letterSpacing: 0.5 }}>CADENCE (RPM)</Text>
                  <TextInput
                    value={cadence} onChangeText={setCadence} placeholder="0" placeholderTextColor={colors.muted}
                    keyboardType="number-pad" returnKeyType="done"
                    style={{ backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 16, paddingVertical: 14, fontSize: 18, color: colors.foreground, fontWeight: "700", textAlign: "center" }}
                  />
                </View>
              </View>
            </>
          )}

          {/* Exercises (for gym) */}
          {workoutType === "gym" && (
            <View style={{ marginBottom: 20 }}>
              <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 12, letterSpacing: 0.5 }}>EXERCISES</Text>
              {exercises.map((exercise) => (
                <ExerciseCard
                  key={exercise.id}
                  exercise={exercise}
                  colors={colors}
                  weightUnit={weightUnit}
                  onAddSet={() => addSet(exercise.id)}
                  onUpdateSet={(setId, field, value) => updateSet(exercise.id, setId, field, value)}
                  onRemoveSet={(setId) => removeSet(exercise.id, setId)}
                  onRemoveExercise={() => removeExercise(exercise.id)}
                  onSetCompleted={() => setShowRestTimer(true)}
                />
              ))}
              <Pressable
                style={({ pressed }) => ({
                  borderRadius: 14, borderWidth: 2, borderColor: colors.primary, borderStyle: "dashed",
                  paddingVertical: 16, alignItems: "center", flexDirection: "row", justifyContent: "center",
                  gap: 8, opacity: pressed ? 0.7 : 1, marginTop: exercises.length > 0 ? 8 : 0,
                })}
                onPress={() => setShowExercisePicker(true)}
              >
                <IconSymbol name="plus" size={20} color={colors.primary} />
                <Text style={{ fontSize: 15, fontWeight: "700", color: colors.primary }}>Add Exercise</Text>
              </Pressable>
            </View>
          )}

          {/* Rating */}
          <View style={{ marginBottom: 20 }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 8, letterSpacing: 0.5 }}>
              WORKOUT RATING
            </Text>
            <View style={{ flexDirection: "row", gap: 8, justifyContent: "center" }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Pressable
                  key={star}
                  onPress={() => { setRating(star === rating ? 0 : star); if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                  style={({ pressed }) => ({ padding: 4, opacity: pressed ? 0.7 : 1 })}
                >
                  <Text style={{ fontSize: 32 }}>{star <= rating ? "⭐" : "☆"}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Photos */}
          <View style={{ marginBottom: 20 }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 12, letterSpacing: 0.5 }}>PHOTOS</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: "row", gap: 10 }}>
                {photoUris.map((uri, i) => (
                  <View key={i} style={{ position: "relative" }}>
                    <Image source={{ uri }} style={{ width: 90, height: 90, borderRadius: 12 }} />
                    <Pressable
                      style={{ position: "absolute", top: -6, right: -6, backgroundColor: colors.error, borderRadius: 10, width: 20, height: 20, alignItems: "center", justifyContent: "center" }}
                      onPress={() => setPhotoUris((prev) => prev.filter((_, idx) => idx !== i))}
                    >
                      <IconSymbol name="xmark" size={12} color="#FFFFFF" />
                    </Pressable>
                  </View>
                ))}
                <Pressable
                  style={({ pressed }) => ({
                    width: 90, height: 90, borderRadius: 12, borderWidth: 2, borderColor: colors.border,
                    borderStyle: "dashed", alignItems: "center", justifyContent: "center",
                    opacity: pressed ? 0.7 : 1, backgroundColor: colors.surface,
                  })}
                  onPress={showPhotoPicker}
                >
                  <IconSymbol name="camera.fill" size={24} color={colors.muted} />
                  <Text style={{ fontSize: 11, color: colors.muted, marginTop: 4 }}>Add</Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>

          {/* Notes */}
          <View style={{ marginBottom: 20 }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 8, letterSpacing: 0.5 }}>NOTES</Text>
            <TextInput
              value={notes} onChangeText={setNotes}
              placeholder={`How was the ${typeConfig.label.toLowerCase()} session?`}
              placeholderTextColor={colors.muted} multiline numberOfLines={4}
              style={{
                backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.border,
                paddingHorizontal: 16, paddingVertical: 14, fontSize: 15, color: colors.foreground,
                minHeight: 100, textAlignVertical: "top", lineHeight: 22,
              }}
            />
          </View>
        </ScrollView>

        {/* Finish Button */}
        <View style={{
          position: "absolute", bottom: 0, left: 0, right: 0, padding: 20,
          paddingBottom: Platform.OS === "ios" ? 34 : 20, backgroundColor: colors.background,
          borderTopWidth: 1, borderTopColor: colors.border,
        }}>
          <Pressable
            style={({ pressed }) => ({
              backgroundColor: saving ? colors.muted : typeConfig.color,
              borderRadius: 16, paddingVertical: 18, alignItems: "center",
              opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }],
              shadowColor: typeConfig.color, shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
            })}
            onPress={handleFinish}
            disabled={saving}
          >
            <Text style={{ fontSize: 17, fontWeight: "700", color: "#FFFFFF" }}>
              {saving ? "Saving..." : `Finish ${typeConfig.label} Workout`}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <ExercisePickerModal visible={showExercisePicker} colors={colors} onClose={() => setShowExercisePicker(false)} onSelect={addExercise} />
      <RestTimerModal visible={showRestTimer} colors={colors} onClose={() => setShowRestTimer(false)} />
    </ScreenContainer>
  );
}

/* ─── Duration Input Component ─── */
function DurationInput({ runDuration, setRunDuration, colors }: {
  runDuration: { hours: string; minutes: string; seconds: string };
  setRunDuration: React.Dispatch<React.SetStateAction<{ hours: string; minutes: string; seconds: string }>>;
  colors: any;
}) {
  return (
    <View style={{ marginBottom: 20 }}>
      <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 8, letterSpacing: 0.5 }}>DURATION</Text>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        {(["hours", "minutes", "seconds"] as const).map((field, idx) => (
          <View key={field} style={{ flex: 1, alignItems: "center" }}>
            {idx > 0 && <Text style={{ position: "absolute", left: -8, top: 14, fontSize: 24, fontWeight: "700", color: colors.muted, zIndex: 1 }}>:</Text>}
            <TextInput
              value={runDuration[field]}
              onChangeText={(v) => setRunDuration((p) => ({ ...p, [field]: v }))}
              placeholder={field === "hours" ? "0" : "00"}
              placeholderTextColor={colors.muted}
              keyboardType="number-pad" maxLength={2} returnKeyType="done"
              style={{
                backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.border,
                paddingHorizontal: 12, paddingVertical: 14, fontSize: 22, color: colors.foreground,
                fontWeight: "700", textAlign: "center", width: "100%",
              }}
            />
            <Text style={{ fontSize: 11, color: colors.muted, marginTop: 4, textTransform: "capitalize" }}>{field}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/* ─── Exercise Card ─── */
function ExerciseCard({
  exercise, colors, weightUnit, onAddSet, onUpdateSet, onRemoveSet, onRemoveExercise, onSetCompleted,
}: {
  exercise: Exercise; colors: any; weightUnit: "kg" | "lbs";
  onAddSet: () => void;
  onUpdateSet: (setId: string, field: keyof WorkoutSet, value: string | boolean | number) => void;
  onRemoveSet: (setId: string) => void;
  onRemoveExercise: () => void;
  onSetCompleted?: () => void;
}) {
  return (
    <View style={{ backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border, marginBottom: 12, overflow: "hidden" }}>
      <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, backgroundColor: `${colors.primary}10`, borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground }}>{exercise.name}</Text>
          <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>{exercise.muscleGroup}</Text>
        </View>
        <Pressable onPress={onRemoveExercise} style={({ pressed }) => ({ padding: 6, opacity: pressed ? 0.6 : 1 })} hitSlop={8}>
          <IconSymbol name="trash" size={16} color={colors.error} />
        </Pressable>
      </View>

      <View style={{ flexDirection: "row", paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <Text style={{ width: 36, fontSize: 11, fontWeight: "700", color: colors.muted }}>SET</Text>
        <Text style={{ flex: 1, fontSize: 11, fontWeight: "700", color: colors.muted, textAlign: "center" }}>WEIGHT ({weightUnit})</Text>
        <Text style={{ flex: 1, fontSize: 11, fontWeight: "700", color: colors.muted, textAlign: "center" }}>REPS</Text>
        <Text style={{ width: 36, fontSize: 11, fontWeight: "700", color: colors.muted, textAlign: "center" }}>✓</Text>
        <View style={{ width: 24 }} />
      </View>

      {exercise.sets.map((set, i) => (
        <View key={set.id} style={{
          flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 8,
          borderBottomWidth: 1, borderBottomColor: colors.border,
          backgroundColor: set.completed ? `${colors.success}10` : "transparent",
        }}>
          <Text style={{ width: 36, fontSize: 14, fontWeight: "700", color: set.isWarmup ? colors.warning : colors.muted }}>
            {set.isWarmup ? "W" : i + 1}
          </Text>
          <TextInput
            value={set.weight > 0 ? String(set.weight) : ""} placeholder="0" placeholderTextColor={colors.muted}
            onChangeText={(v) => onUpdateSet(set.id, "weight", parseFloat(v) || 0)}
            keyboardType="decimal-pad" returnKeyType="done"
            style={{ flex: 1, textAlign: "center", fontSize: 16, fontWeight: "600", color: colors.foreground, paddingVertical: 6, marginHorizontal: 4, backgroundColor: colors.background, borderRadius: 8 }}
          />
          <TextInput
            value={set.reps > 0 ? String(set.reps) : ""} placeholder="0" placeholderTextColor={colors.muted}
            onChangeText={(v) => onUpdateSet(set.id, "reps", parseInt(v) || 0)}
            keyboardType="number-pad" returnKeyType="done"
            style={{ flex: 1, textAlign: "center", fontSize: 16, fontWeight: "600", color: colors.foreground, paddingVertical: 6, marginHorizontal: 4, backgroundColor: colors.background, borderRadius: 8 }}
          />
          <Pressable
            style={{ width: 36, alignItems: "center" }}
            onPress={() => {
              const wasCompleted = set.completed;
              onUpdateSet(set.id, "completed", !set.completed);
              if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              if (!wasCompleted && onSetCompleted) onSetCompleted();
            }}
          >
            <View style={{
              width: 24, height: 24, borderRadius: 12, borderWidth: 2,
              borderColor: set.completed ? colors.success : colors.border,
              backgroundColor: set.completed ? colors.success : "transparent",
              alignItems: "center", justifyContent: "center",
            }}>
              {set.completed && <IconSymbol name="checkmark" size={12} color="#FFFFFF" />}
            </View>
          </Pressable>
          <Pressable
            style={({ pressed }) => ({ width: 24, alignItems: "center", opacity: pressed ? 0.6 : 1 })}
            onPress={() => onRemoveSet(set.id)} hitSlop={8}
          >
            <IconSymbol name="minus" size={16} color={colors.error} />
          </Pressable>
        </View>
      ))}

      <Pressable
        style={({ pressed }) => ({ paddingVertical: 12, alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 6, opacity: pressed ? 0.7 : 1 })}
        onPress={onAddSet}
      >
        <IconSymbol name="plus" size={16} color={colors.primary} />
        <Text style={{ fontSize: 13, fontWeight: "600", color: colors.primary }}>Add Set</Text>
      </Pressable>
    </View>
  );
}

/* ─── Exercise Picker Modal ─── */
function ExercisePickerModal({ visible, colors, onClose, onSelect }: {
  visible: boolean; colors: any; onClose: () => void;
  onSelect: (name: string, muscleGroup: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [customName, setCustomName] = useState("");

  const filtered = search.trim()
    ? EXERCISE_TEMPLATES.filter((e) =>
        e.name.toLowerCase().includes(search.toLowerCase()) ||
        e.muscleGroup.toLowerCase().includes(search.toLowerCase())
      )
    : EXERCISE_TEMPLATES;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: colors.border }}>
          <Text style={{ flex: 1, fontSize: 20, fontWeight: "800", color: colors.foreground }}>Add Exercise</Text>
          <Pressable onPress={onClose}>
            <IconSymbol name="xmark.circle.fill" size={28} color={colors.muted} />
          </Pressable>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.border, marginHorizontal: 20, marginVertical: 12, paddingHorizontal: 12, paddingVertical: 10, gap: 8 }}>
          <IconSymbol name="list.bullet" size={18} color={colors.muted} />
          <TextInput value={search} onChangeText={setSearch} placeholder="Search exercises..." placeholderTextColor={colors.muted} style={{ flex: 1, fontSize: 15, color: colors.foreground }} returnKeyType="search" />
        </View>

        <View style={{ flexDirection: "row", marginHorizontal: 20, marginBottom: 12, gap: 8 }}>
          <TextInput
            value={customName} onChangeText={setCustomName} placeholder="Custom exercise name..." placeholderTextColor={colors.muted}
            style={{ flex: 1, backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: colors.foreground }}
            returnKeyType="done"
          />
          <Pressable
            style={({ pressed }) => ({ backgroundColor: customName.trim() ? colors.primary : colors.border, borderRadius: 12, paddingHorizontal: 16, alignItems: "center", justifyContent: "center", opacity: pressed ? 0.8 : 1 })}
            onPress={() => { if (customName.trim()) { onSelect(customName.trim(), "Custom"); setCustomName(""); } }}
            disabled={!customName.trim()}
          >
            <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>Add</Text>
          </Pressable>
        </View>

        <FlatList
          data={filtered} keyExtractor={(item) => item.name}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", paddingVertical: 14, paddingHorizontal: 16, backgroundColor: pressed ? `${colors.primary}10` : colors.surface, borderRadius: 12, marginBottom: 8, borderWidth: 1, borderColor: colors.border })}
              onPress={() => onSelect(item.name, item.muscleGroup)}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 15, fontWeight: "600", color: colors.foreground }}>{item.name}</Text>
                <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>{item.muscleGroup}</Text>
              </View>
              <IconSymbol name="plus" size={20} color={colors.primary} />
            </Pressable>
          )}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </Modal>
  );
}
