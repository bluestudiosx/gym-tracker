import React, { useEffect, useRef } from "react";
import { Animated, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import { useColors } from "@/hooks/use-colors";
import { Medal } from "@/lib/types";

interface Props {
  medals: Medal[];
  onClose: () => void;
}

export function MedalEarnedModal({ medals, onClose }: Props) {
  const colors = useColors();
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 60,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const medal = medals[0];
  const tierColor =
    medal.tier === "gold" ? "#FFD700" : medal.tier === "silver" ? "#C0C0C0" : "#CD7F32";

  return (
    <Modal transparent animationType="fade" visible>
      <View style={styles.overlay}>
        <Animated.View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: tierColor,
              transform: [{ scale: scaleAnim }],
              opacity: opacityAnim,
            },
          ]}
        >
          {/* Glow ring */}
          <View
            style={[
              styles.iconRing,
              { backgroundColor: `${tierColor}22`, borderColor: `${tierColor}66` },
            ]}
          >
            <Text style={styles.icon}>{medal.icon}</Text>
          </View>

          <Text style={[styles.title, { color: tierColor }]}>Medal Earned!</Text>
          <Text style={[styles.medalName, { color: colors.foreground }]}>{medal.name}</Text>
          <Text style={[styles.description, { color: colors.muted }]}>{medal.description}</Text>

          {medals.length > 1 && (
            <Text style={[styles.more, { color: colors.primary }]}>
              +{medals.length - 1} more medal{medals.length > 2 ? "s" : ""}!
            </Text>
          )}

          <Pressable
            style={[styles.btn, { backgroundColor: colors.primary }]}
            onPress={onClose}
          >
            <Text style={styles.btnText}>Awesome! 🎉</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  card: {
    width: "100%",
    borderRadius: 28,
    padding: 32,
    alignItems: "center",
    borderWidth: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 20,
  },
  iconRing: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  icon: {
    fontSize: 52,
  },
  title: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  medalName: {
    fontSize: 24,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 8,
  },
  more: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 8,
  },
  btn: {
    marginTop: 20,
    paddingHorizontal: 36,
    paddingVertical: 14,
    borderRadius: 14,
    width: "100%",
    alignItems: "center",
  },
  btnText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
