import { useState, useCallback } from "react";
import { View, Text, Pressable, Modal, ScrollView, Dimensions, StyleSheet, LayoutAnimation, Platform, UIManager } from "react-native";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

// Enable LayoutAnimation on Android
if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface MenuItem {
  label: string;
  icon: string;
  route: string;
}

interface MenuCategory {
  id: string;
  label: string;
  icon: string;
  color: string;
  items: MenuItem[];
}

const GENERAL_ITEMS: MenuItem[] = [
  { label: "History", icon: "calendar", route: "/(tabs)/history" },
  { label: "Body & Measurements", icon: "scalemass.fill", route: "/(tabs)/measurements" },
  { label: "Records", icon: "trophy.fill", route: "/(tabs)/records" },
  { label: "Medals", icon: "medal.fill", route: "/(tabs)/medals" },
  { label: "Templates", icon: "list.bullet", route: "/(tabs)/templates" },
  { label: "Before & After", icon: "photo.fill", route: "/(tabs)/compare" },
  { label: "Photos", icon: "camera.fill", route: "/(tabs)/photos" },
  { label: "Reports", icon: "chart.bar.fill", route: "/(tabs)/weekly-report" },
  { label: "Exercise Guide", icon: "book.fill", route: "/(tabs)/exercise-tutorial" },
  { label: "Health Tracking", icon: "heart.fill", route: "/(tabs)/health" },
  { label: "Support Developer", icon: "heart.circle.fill", route: "/(tabs)/support-developer" },
  { label: "Export Data", icon: "square.and.arrow.up", route: "/(tabs)/export-data" },
  { label: "Leaderboard", icon: "crown.fill", route: "/(tabs)/leaderboard" },
  { label: "Profile", icon: "person.3.fill", route: "/(tabs)/profile" },
];

const CATEGORIES: MenuCategory[] = [
  {
    id: "gym",
    label: "Gym",
    icon: "dumbbell.fill",
    color: "#EF4444",
    items: [
      { label: "Dashboard", icon: "house.fill", route: "/(tabs)" },
      { label: "Gym Stats", icon: "chart.bar.fill", route: "/(tabs)/gym-stats" },
      { label: "Exercise Stats", icon: "chart.line.uptrend.xyaxis", route: "/(tabs)/exercise-stats" },
    ],
  },
  {
    id: "running",
    label: "Running",
    icon: "figure.run",
    color: "#22C55E",
    items: [
      { label: "Dashboard", icon: "figure.run", route: "/(tabs)/running" },
      { label: "Running Stats", icon: "chart.line.uptrend.xyaxis", route: "/(tabs)/running-stats" },
    ],
  },
  {
    id: "swimming",
    label: "Swimming",
    icon: "figure.pool.swim",
    color: "#3B82F6",
    items: [
      { label: "Dashboard", icon: "figure.pool.swim", route: "/(tabs)/swimming" },
      { label: "Swimming Stats", icon: "chart.bar.fill", route: "/(tabs)/swimming-stats" },
    ],
  },
  {
    id: "cycling",
    label: "Cycling",
    icon: "bicycle",
    color: "#F59E0B",
    items: [
      { label: "Dashboard", icon: "bicycle", route: "/(tabs)/cycling" },
      { label: "Cycling Stats", icon: "chart.line.uptrend.xyaxis", route: "/(tabs)/cycling-stats" },
    ],
  },
];

export function HamburgerMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});
  const colors = useDynamicColors();
  const screenHeight = Dimensions.get("window").height;

  const toggleCategory = useCallback((categoryId: string) => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedCategories((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  }, []);

  const handleNavigation = useCallback((route: string) => {
    setIsOpen(false);
    setTimeout(() => {
      router.push(route as never);
    }, 300);
  }, []);

  return (
    <>
      {/* Hamburger Button */}
      <Pressable
        onPress={() => setIsOpen(true)}
        style={({ pressed }) => [
          {
            padding: 12,
            opacity: pressed ? 0.6 : 1,
          },
        ]}
      >
        <IconSymbol size={28} name="line.horizontal.3" color={colors.foreground} />
      </Pressable>

      {/* Bottom Sheet Modal */}
      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        {/* Overlay */}
        <Pressable
          style={{
            flex: 1,
            backgroundColor: "rgba(0, 0, 0, 0.4)",
          }}
          onPress={() => setIsOpen(false)}
        >
          {/* Bottom Sheet Content */}
          <Pressable
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: colors.background,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              paddingTop: 16,
              paddingBottom: 32,
              paddingHorizontal: 20,
              maxHeight: screenHeight * 0.8,
              borderTopWidth: 1,
              borderTopColor: colors.border,
            }}
            onPress={(e) => e.stopPropagation()}
          >
            {/* Handle Bar */}
            <View
              style={{
                width: 40,
                height: 4,
                backgroundColor: colors.muted,
                borderRadius: 2,
                alignSelf: "center",
                marginBottom: 20,
                opacity: 0.5,
              }}
            />

            {/* Menu Title */}
            <Text
              style={{
                fontSize: 20,
                fontWeight: "800",
                color: colors.foreground,
                marginBottom: 16,
              }}
            >
              Navigation
            </Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Activity Categories with Dropdowns */}
              <View style={{ marginBottom: 16 }}>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "700",
                    color: colors.muted,
                    letterSpacing: 1.2,
                    textTransform: "uppercase",
                    marginBottom: 8,
                    paddingHorizontal: 4,
                  }}
                >
                  Activities
                </Text>

                {CATEGORIES.map((category) => {
                  const isExpanded = expandedCategories[category.id] || false;
                  return (
                    <View key={category.id} style={{ marginBottom: 4 }}>
                      {/* Category Header */}
                      <Pressable
                        onPress={() => toggleCategory(category.id)}
                        style={({ pressed }) => [
                          {
                            flexDirection: "row",
                            alignItems: "center",
                            paddingVertical: 14,
                            paddingHorizontal: 12,
                            borderRadius: 12,
                            backgroundColor: isExpanded ? `${category.color}12` : pressed ? colors.surface : "transparent",
                          },
                        ]}
                      >
                        <View
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            backgroundColor: `${category.color}20`,
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                        >
                          <IconSymbol size={20} name={category.icon as any} color={category.color} />
                        </View>
                        <Text
                          style={{
                            fontSize: 17,
                            fontWeight: "700",
                            color: colors.foreground,
                            marginLeft: 14,
                            flex: 1,
                          }}
                        >
                          {category.label}
                        </Text>
                        <IconSymbol
                          size={18}
                          name={isExpanded ? "chevron.up" : "chevron.down"}
                          color={colors.muted}
                        />
                      </Pressable>

                      {/* Expanded Items */}
                      {isExpanded && (
                        <View style={{ paddingLeft: 20, marginTop: 2 }}>
                          {category.items.map((item, idx) => (
                            <Pressable
                              key={idx}
                              onPress={() => handleNavigation(item.route)}
                              style={({ pressed }) => [
                                {
                                  flexDirection: "row",
                                  alignItems: "center",
                                  paddingVertical: 12,
                                  paddingHorizontal: 12,
                                  borderRadius: 10,
                                  backgroundColor: pressed ? colors.surface : "transparent",
                                  borderLeftWidth: 2,
                                  borderLeftColor: `${category.color}40`,
                                  marginLeft: 16,
                                },
                              ]}
                            >
                              <IconSymbol size={20} name={item.icon as any} color={category.color} />
                              <Text
                                style={{
                                  fontSize: 15,
                                  fontWeight: "500",
                                  color: colors.foreground,
                                  marginLeft: 12,
                                }}
                              >
                                {item.label}
                              </Text>
                            </Pressable>
                          ))}
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>

              {/* Divider */}
              <View
                style={{
                  height: 1,
                  backgroundColor: colors.border,
                  marginVertical: 8,
                  marginHorizontal: 4,
                }}
              />

              {/* General Items */}
              <View style={{ marginTop: 8 }}>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "700",
                    color: colors.muted,
                    letterSpacing: 1.2,
                    textTransform: "uppercase",
                    marginBottom: 8,
                    paddingHorizontal: 4,
                  }}
                >
                  General
                </Text>

                {GENERAL_ITEMS.map((item, idx) => (
                  <Pressable
                    key={idx}
                    onPress={() => handleNavigation(item.route)}
                    style={({ pressed }) => [
                      {
                        flexDirection: "row",
                        alignItems: "center",
                        paddingVertical: 14,
                        paddingHorizontal: 12,
                        marginBottom: 2,
                        borderRadius: 12,
                        backgroundColor: pressed ? colors.surface : "transparent",
                      },
                    ]}
                  >
                    <IconSymbol size={24} name={item.icon as any} color={colors.primary} />
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: "600",
                        color: colors.foreground,
                        marginLeft: 14,
                      }}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
