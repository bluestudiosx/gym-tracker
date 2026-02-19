import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Platform, Pressable, View, Text } from "react-native";

import { HapticTab } from "@/components/haptic-tab";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { HamburgerMenu } from "@/components/hamburger-menu";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

function CustomTabBar() {
  const colors = useDynamicColors();
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === "web" ? 12 : Math.max(insets.bottom, 8);

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.surface,
        borderTopColor: colors.border,
        borderTopWidth: 0.5,
        paddingTop: 8,
        paddingBottom: bottomPadding,
      }}
    >
      {/* Left: Hamburger Menu */}
      <View style={{ flex: 1, alignItems: "center" }}>
        <HamburgerMenu />
      </View>

      {/* Center-Left: Plus Button */}
      <View style={{ flex: 1, alignItems: "center" }}>
        <Pressable
          onPress={() => router.push("/workout/new" as never)}
          style={({ pressed }) => [
            {
              alignItems: "center",
              justifyContent: "center",
              opacity: pressed ? 0.9 : 1,
              transform: [{ scale: pressed ? 0.95 : 1 }],
            },
          ]}
        >
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              backgroundColor: colors.primary,
              alignItems: "center",
              justifyContent: "center",
              marginTop: -20,
              shadowColor: colors.primary,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.4,
              shadowRadius: 8,
              elevation: 8,
            }}
          >
            <IconSymbol size={28} name="plus" color="#FFFFFF" />
          </View>
        </Pressable>
      </View>

      {/* Center-Right: Leaderboard */}
      <View style={{ flex: 1, alignItems: "center" }}>
        <Pressable
          onPress={() => {
            if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push("/(tabs)/leaderboard" as never);
          }}
          style={({ pressed }) => [
            {
              alignItems: "center",
              justifyContent: "center",
              padding: 8,
              opacity: pressed ? 0.6 : 1,
            },
          ]}
        >
          <IconSymbol size={26} name="trophy.fill" color={colors.foreground} />
          <Text
            style={{
              fontSize: 10,
              fontWeight: "600",
              color: colors.muted,
              marginTop: 2,
            }}
          >
            Ranks
          </Text>
        </Pressable>
      </View>

      {/* Right: Settings */}
      <View style={{ flex: 1, alignItems: "center" }}>
        <Pressable
          onPress={() => router.push("/(tabs)/settings" as never)}
          style={({ pressed }) => [
            {
              padding: 12,
              opacity: pressed ? 0.6 : 1,
            },
          ]}
        >
          <IconSymbol size={28} name="gear" color={colors.foreground} />
        </Pressable>
      </View>
    </View>
  );
}

export default function TabLayout() {
  const colors = useDynamicColors();

  return (
    <Tabs
      tabBar={() => <CustomTabBar />}
      screenOptions={{
        headerShown: false,
      }}
    >
      {/* Default screen (Gym) */}
      <Tabs.Screen name="index" />
      <Tabs.Screen name="menu" />
      <Tabs.Screen name="history" />
      <Tabs.Screen name="running" />
      <Tabs.Screen name="stats" />
      <Tabs.Screen name="medals" />
      <Tabs.Screen name="photos" />
      <Tabs.Screen name="new-workout" />
      <Tabs.Screen name="leaderboard" />
      <Tabs.Screen name="settings" />
      <Tabs.Screen name="compare" />
      <Tabs.Screen name="exercise-detail" />
      <Tabs.Screen name="exercise-stats" />
      <Tabs.Screen name="gym-stats" />
      <Tabs.Screen name="measurements" />
      <Tabs.Screen name="records" />
      <Tabs.Screen name="running-stats" />
      <Tabs.Screen name="templates" />
      <Tabs.Screen name="profile" />
      <Tabs.Screen name="swimming" />
      <Tabs.Screen name="swimming-stats" />
      <Tabs.Screen name="cycling" />
      <Tabs.Screen name="cycling-stats" />
      <Tabs.Screen name="weekly-report" />
      <Tabs.Screen name="exercise-tutorial" />
      <Tabs.Screen name="export-data" />
      <Tabs.Screen name="health" />
      <Tabs.Screen name="support-developer" />
    </Tabs>
  );
}
