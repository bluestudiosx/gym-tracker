import { useEffect, useRef, useState } from "react";
import { Modal, Pressable, Text, View, Platform } from "react-native";
import * as Haptics from "expo-haptics";
import { IconSymbol } from "@/components/ui/icon-symbol";

const REST_OPTIONS = [30, 60, 90, 120, 180];

export function RestTimerModal({
  visible,
  colors,
  onClose,
}: {
  visible: boolean;
  colors: any;
  onClose: () => void;
}) {
  const [selectedDuration, setSelectedDuration] = useState(60);
  const [remaining, setRemaining] = useState(60);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (visible) {
      setRemaining(selectedDuration);
      setIsRunning(true);
      setIsFinished(false);
    } else {
      setIsRunning(false);
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
  }, [visible]);

  useEffect(() => {
    if (isRunning && remaining > 0) {
      intervalRef.current = setInterval(() => {
        setRemaining((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            setIsFinished(true);
            if (Platform.OS !== "web") {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
      };
    }
  }, [isRunning, remaining]);

  function selectDuration(d: number) {
    setSelectedDuration(d);
    setRemaining(d);
    setIsRunning(true);
    setIsFinished(false);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

  function togglePause() {
    setIsRunning((prev) => !prev);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }

  function resetTimer() {
    setRemaining(selectedDuration);
    setIsRunning(true);
    setIsFinished(false);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

  const progress = selectedDuration > 0 ? remaining / selectedDuration : 0;
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={{
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.7)",
        justifyContent: "center",
        alignItems: "center",
        padding: 30,
      }}>
        <View style={{
          backgroundColor: colors.background,
          borderRadius: 24,
          padding: 30,
          width: "100%",
          maxWidth: 340,
          alignItems: "center",
        }}>
          {/* Header */}
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 24, width: "100%" }}>
            <IconSymbol name="stopwatch.fill" size={22} color={colors.primary} />
            <Text style={{ fontSize: 20, fontWeight: "800", color: colors.foreground, marginLeft: 10, flex: 1 }}>
              Rest Timer
            </Text>
            <Pressable onPress={onClose} style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
              <IconSymbol name="xmark.circle.fill" size={28} color={colors.muted} />
            </Pressable>
          </View>

          {/* Timer Circle */}
          <View style={{
            width: 180,
            height: 180,
            borderRadius: 90,
            borderWidth: 8,
            borderColor: isFinished ? colors.success : `${colors.primary}25`,
            justifyContent: "center",
            alignItems: "center",
            marginBottom: 24,
            position: "relative",
          }}>
            {/* Progress Ring */}
            <View style={{
              position: "absolute",
              top: -8,
              left: -8,
              width: 180,
              height: 180,
              borderRadius: 90,
              borderWidth: 8,
              borderColor: isFinished ? colors.success : colors.primary,
              borderTopColor: "transparent",
              borderRightColor: progress > 0.25 ? (isFinished ? colors.success : colors.primary) : "transparent",
              borderBottomColor: progress > 0.5 ? (isFinished ? colors.success : colors.primary) : "transparent",
              borderLeftColor: progress > 0.75 ? (isFinished ? colors.success : colors.primary) : "transparent",
              transform: [{ rotate: "-90deg" }],
            }} />
            
            {isFinished ? (
              <View style={{ alignItems: "center" }}>
                <IconSymbol name="checkmark" size={40} color={colors.success} />
                <Text style={{ fontSize: 16, fontWeight: "700", color: colors.success, marginTop: 8 }}>
                  Done!
                </Text>
              </View>
            ) : (
              <View style={{ alignItems: "center" }}>
                <Text style={{
                  fontSize: 48,
                  fontWeight: "800",
                  color: colors.foreground,
                  fontVariant: ["tabular-nums"],
                }}>
                  {minutes}:{String(seconds).padStart(2, "0")}
                </Text>
                <Text style={{ fontSize: 13, color: colors.muted, marginTop: 4 }}>
                  {isRunning ? "resting..." : "paused"}
                </Text>
              </View>
            )}
          </View>

          {/* Duration Options */}
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 20, flexWrap: "wrap", justifyContent: "center" }}>
            {REST_OPTIONS.map((d) => (
              <Pressable
                key={d}
                style={({ pressed }) => ({
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  borderRadius: 12,
                  backgroundColor: selectedDuration === d ? colors.primary : colors.surface,
                  borderWidth: 1,
                  borderColor: selectedDuration === d ? colors.primary : colors.border,
                  opacity: pressed ? 0.8 : 1,
                })}
                onPress={() => selectDuration(d)}
              >
                <Text style={{
                  fontSize: 14,
                  fontWeight: "700",
                  color: selectedDuration === d ? "#FFFFFF" : colors.foreground,
                }}>
                  {d >= 60 ? `${d / 60}m` : `${d}s`}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Controls */}
          <View style={{ flexDirection: "row", gap: 12 }}>
            {!isFinished && (
              <Pressable
                style={({ pressed }) => ({
                  flex: 1,
                  backgroundColor: isRunning ? colors.warning : colors.success,
                  borderRadius: 14,
                  paddingVertical: 14,
                  alignItems: "center",
                  opacity: pressed ? 0.85 : 1,
                })}
                onPress={togglePause}
              >
                <Text style={{ fontSize: 15, fontWeight: "700", color: "#FFFFFF" }}>
                  {isRunning ? "Pause" : "Resume"}
                </Text>
              </Pressable>
            )}
            <Pressable
              style={({ pressed }) => ({
                flex: 1,
                backgroundColor: isFinished ? colors.primary : colors.surface,
                borderRadius: 14,
                paddingVertical: 14,
                alignItems: "center",
                borderWidth: isFinished ? 0 : 1,
                borderColor: colors.border,
                opacity: pressed ? 0.85 : 1,
              })}
              onPress={isFinished ? onClose : resetTimer}
            >
              <Text style={{
                fontSize: 15,
                fontWeight: "700",
                color: isFinished ? "#FFFFFF" : colors.foreground,
              }}>
                {isFinished ? "Continue Workout" : "Reset"}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
