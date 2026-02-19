import { useState, useEffect, useCallback } from "react";
import { ScrollView, Text, View, Pressable, StyleSheet, Alert, ActivityIndicator, Switch, Platform } from "react-native";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";

import { ScreenContainer } from "@/components/screen-container";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { useThemeCustomization } from "@/lib/theme-customization-context";
import { PRIMARY_PALETTES, BACKGROUND_PALETTES } from "@/lib/color-palettes";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { useWorkout } from "@/lib/workout-context";
import {
  getNotificationSettings,
  saveNotificationSettings,
  requestNotificationPermissions,
  checkNotificationPermissions,
  DAY_LABELS,
} from "@/lib/notifications";
import { NotificationSettings } from "@/lib/types";

export default function SettingsScreen() {
  const colors = useDynamicColors();
  const { user, logout } = useAuth();
  const { primaryPaletteId, backgroundPaletteId, setPrimaryPalette, setBackgroundPalette } =
    useThemeCustomization();
  const { weightUnit, updateWeightUnit } = useWorkout();
  const [deleting, setDeleting] = useState(false);

  // Notification state
  const [notifSettings, setNotifSettings] = useState<NotificationSettings | null>(null);
  const [hasPermission, setHasPermission] = useState(false);

  useEffect(() => {
    (async () => {
      const settings = await getNotificationSettings();
      setNotifSettings(settings);
      const perm = await checkNotificationPermissions();
      setHasPermission(perm);
    })();
  }, []);

  const updateNotifSetting = useCallback(
    async (key: keyof NotificationSettings, value: any) => {
      if (!notifSettings) return;
      const updated = { ...notifSettings, [key]: value };
      setNotifSettings(updated);
      await saveNotificationSettings(updated);
    },
    [notifSettings]
  );

  const handleEnableNotifications = async () => {
    const granted = await requestNotificationPermissions();
    setHasPermission(granted);
    if (granted && notifSettings) {
      await updateNotifSetting("workoutReminders", true);
    }
  };

  const toggleReminderDay = (day: number) => {
    if (!notifSettings) return;
    const days = notifSettings.reminderDays.includes(day)
      ? notifSettings.reminderDays.filter((d) => d !== day)
      : [...notifSettings.reminderDays, day].sort();
    updateNotifSetting("reminderDays", days);
  };

  const handleLogout = () => {
    if (Platform.OS === "web") { logout(); return; }
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign Out", style: "destructive", onPress: () => logout() },
    ]);
  };

  const handleDeleteAccount = () => {
    const doDelete = async () => {
      try {
        setDeleting(true);
        await (trpc as any).account.delete.mutate();
        logout();
      } catch (error) {
        console.error("[Settings] Delete account failed:", error);
        if (Platform.OS === "web") alert("Failed to delete account. Please try again.");
        else Alert.alert("Error", "Failed to delete account. Please try again.");
      } finally {
        setDeleting(false);
      }
    };

    if (Platform.OS === "web") {
      if (confirm("Are you sure you want to delete your account? This action cannot be undone.")) doDelete();
    } else {
      Alert.alert("Delete Account", "Are you sure? This cannot be undone. All data will be permanently removed.", [
        { text: "Cancel", style: "cancel" },
        { text: "Delete Account", style: "destructive", onPress: doDelete },
      ]);
    }
  };

  function handlePrimaryChange(paletteId: string) {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPrimaryPalette(paletteId);
  }

  function handleBackgroundChange(paletteId: string) {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setBackgroundPalette(paletteId);
  }

  const s = StyleSheet.create({
    section: { marginBottom: 28 },
    sectionTitle: { fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 12, letterSpacing: 0.5 },
    sectionSubtitle: { fontSize: 12, color: colors.muted, marginBottom: 12 },
    paletteGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
    paletteButton: { flex: 1, minWidth: "45%", borderRadius: 16, padding: 14, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: colors.border },
    paletteButtonSelected: { borderWidth: 3 },
    paletteName: { fontSize: 13, fontWeight: "600", marginTop: 8, textAlign: "center" },
    colorPreview: { width: 40, height: 40, borderRadius: 8 },
    settingRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border },
    settingLabel: { fontSize: 15, fontWeight: "600", color: colors.foreground, flex: 1 },
    settingDesc: { fontSize: 12, color: colors.muted, marginTop: 2 },
    card: { backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 16, marginBottom: 16 },
  });

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={{ marginBottom: 24 }}>
          <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground }}>Settings</Text>
          <Text style={{ fontSize: 14, color: colors.muted, marginTop: 4 }}>Customize your experience</Text>
        </View>

        {/* User Profile Section */}
        {user && (
          <Pressable
            onPress={() => router.push("/(tabs)/profile" as never)}
            style={({ pressed }) => ({
              marginBottom: 28, padding: 16, borderRadius: 16, backgroundColor: colors.surface,
              borderWidth: 1, borderColor: colors.border, opacity: pressed ? 0.8 : 1,
            })}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primary, justifyContent: "center", alignItems: "center", marginRight: 14 }}>
                <Text style={{ fontSize: 20, color: "#FFFFFF", fontWeight: "700" }}>
                  {(user.name || user.email || "U").charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, fontWeight: "600", color: colors.foreground }}>{user.name || "User"}</Text>
                {user.email && <Text style={{ fontSize: 13, color: colors.muted, marginTop: 2 }}>{user.email}</Text>}
              </View>
              <IconSymbol name="chevron.right" size={20} color={colors.muted} />
            </View>
            <Text style={{ fontSize: 12, color: colors.primary, marginTop: 8, fontWeight: "600" }}>Edit Profile & Location</Text>
          </Pressable>
        )}

        {/* ─── Notifications ─── */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>🔔 Notifications</Text>

          {!hasPermission && Platform.OS !== "web" ? (
            <Pressable
              onPress={handleEnableNotifications}
              style={({ pressed }) => ({
                padding: 16, borderRadius: 14, backgroundColor: `${colors.primary}15`,
                borderWidth: 1, borderColor: `${colors.primary}30`, alignItems: "center",
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <IconSymbol name="bell.fill" size={24} color={colors.primary} />
              <Text style={{ fontSize: 15, fontWeight: "700", color: colors.primary, marginTop: 8 }}>Enable Notifications</Text>
              <Text style={{ fontSize: 12, color: colors.muted, marginTop: 4, textAlign: "center" }}>
                Get workout reminders, streak alerts, and achievement notifications
              </Text>
            </Pressable>
          ) : (
            <View style={s.card}>
              {notifSettings && (
                <>
                  <View style={s.settingRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={s.settingLabel}>Workout Reminders</Text>
                      <Text style={s.settingDesc}>Get reminded on your training days</Text>
                    </View>
                    <Switch
                      value={notifSettings.workoutReminders}
                      onValueChange={(v) => updateNotifSetting("workoutReminders", v)}
                      trackColor={{ false: colors.border, true: `${colors.primary}80` }}
                      thumbColor={notifSettings.workoutReminders ? colors.primary : "#f4f3f4"}
                    />
                  </View>

                  {notifSettings.workoutReminders && (
                    <View style={{ paddingVertical: 12 }}>
                      <Text style={{ fontSize: 13, fontWeight: "600", color: colors.muted, marginBottom: 8 }}>REMINDER DAYS</Text>
                      <View style={{ flexDirection: "row", gap: 6 }}>
                        {DAY_LABELS.map((label, idx) => {
                          const isActive = notifSettings.reminderDays.includes(idx);
                          return (
                            <Pressable
                              key={idx}
                              onPress={() => toggleReminderDay(idx)}
                              style={({ pressed }) => ({
                                flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: "center",
                                backgroundColor: isActive ? `${colors.primary}20` : colors.background,
                                borderWidth: 1.5, borderColor: isActive ? colors.primary : colors.border,
                                opacity: pressed ? 0.7 : 1,
                              })}
                            >
                              <Text style={{ fontSize: 12, fontWeight: "700", color: isActive ? colors.primary : colors.muted }}>
                                {label}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                      <Text style={{ fontSize: 12, color: colors.muted, marginTop: 8 }}>
                        Reminder at {notifSettings.reminderTime}
                      </Text>
                    </View>
                  )}

                  <View style={s.settingRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={s.settingLabel}>Streak Alerts</Text>
                      <Text style={s.settingDesc}>Remind you before your streak breaks</Text>
                    </View>
                    <Switch
                      value={notifSettings.streakAlerts}
                      onValueChange={(v) => updateNotifSetting("streakAlerts", v)}
                      trackColor={{ false: colors.border, true: `${colors.primary}80` }}
                      thumbColor={notifSettings.streakAlerts ? colors.primary : "#f4f3f4"}
                    />
                  </View>

                  <View style={s.settingRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={s.settingLabel}>Medal Alerts</Text>
                      <Text style={s.settingDesc}>Notify when you earn or approach a medal</Text>
                    </View>
                    <Switch
                      value={notifSettings.medalAlerts}
                      onValueChange={(v) => updateNotifSetting("medalAlerts", v)}
                      trackColor={{ false: colors.border, true: `${colors.primary}80` }}
                      thumbColor={notifSettings.medalAlerts ? colors.primary : "#f4f3f4"}
                    />
                  </View>

                  <View style={s.settingRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={s.settingLabel}>PR Celebrations</Text>
                      <Text style={s.settingDesc}>Celebrate new personal records</Text>
                    </View>
                    <Switch
                      value={notifSettings.prAlerts}
                      onValueChange={(v) => updateNotifSetting("prAlerts", v)}
                      trackColor={{ false: colors.border, true: `${colors.primary}80` }}
                      thumbColor={notifSettings.prAlerts ? colors.primary : "#f4f3f4"}
                    />
                  </View>

                  <View style={s.settingRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={s.settingLabel}>Weekly Summary</Text>
                      <Text style={s.settingDesc}>Sunday evening recap of your week</Text>
                    </View>
                    <Switch
                      value={notifSettings.weeklySummary}
                      onValueChange={(v) => updateNotifSetting("weeklySummary", v)}
                      trackColor={{ false: colors.border, true: `${colors.primary}80` }}
                      thumbColor={notifSettings.weeklySummary ? colors.primary : "#f4f3f4"}
                    />
                  </View>

                  <View style={[s.settingRow, { borderBottomWidth: 0 }]}>
                    <View style={{ flex: 1 }}>
                      <Text style={s.settingLabel}>Rest Day Reminders</Text>
                      <Text style={s.settingDesc}>Suggest rest after 5+ consecutive days</Text>
                    </View>
                    <Switch
                      value={notifSettings.restDayReminders}
                      onValueChange={(v) => updateNotifSetting("restDayReminders", v)}
                      trackColor={{ false: colors.border, true: `${colors.primary}80` }}
                      thumbColor={notifSettings.restDayReminders ? colors.primary : "#f4f3f4"}
                    />
                  </View>
                </>
              )}
            </View>
          )}
        </View>

        {/* ─── Units ─── */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>⚖️ Units</Text>
          <View style={s.card}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <Text style={s.settingLabel}>Weight Unit</Text>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {(["kg", "lbs"] as const).map((unit) => (
                  <Pressable
                    key={unit}
                    onPress={() => {
                      updateWeightUnit(unit);
                      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                    style={({ pressed }) => ({
                      paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10,
                      backgroundColor: weightUnit === unit ? `${colors.primary}20` : colors.background,
                      borderWidth: 1.5, borderColor: weightUnit === unit ? colors.primary : colors.border,
                      opacity: pressed ? 0.7 : 1,
                    })}
                  >
                    <Text style={{ fontSize: 14, fontWeight: "700", color: weightUnit === unit ? colors.primary : colors.muted }}>
                      {unit.toUpperCase()}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        </View>

        {/* ─── Appearance ─── */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>🎨 Accent Color</Text>
          <View style={s.paletteGrid}>
            {PRIMARY_PALETTES.map((palette) => (
              <Pressable
                key={palette.id}
                style={({ pressed }) => [
                  s.paletteButton,
                  primaryPaletteId === palette.id && s.paletteButtonSelected,
                  primaryPaletteId === palette.id && { borderColor: palette.primaryLight },
                  pressed && { opacity: 0.7 },
                ]}
                onPress={() => handlePrimaryChange(palette.id)}
              >
                <View style={[s.colorPreview, { backgroundColor: palette.primaryLight }]} />
                <Text style={[s.paletteName, { color: colors.foreground }]}>{palette.name}</Text>
                {primaryPaletteId === palette.id && (
                  <View style={{ position: "absolute", top: 8, right: 8 }}>
                    <IconSymbol name="checkmark.circle.fill" size={20} color={palette.primaryLight} />
                  </View>
                )}
              </Pressable>
            ))}
          </View>
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>🖼️ Background Color</Text>
          <View style={s.paletteGrid}>
            {BACKGROUND_PALETTES.map((palette) => (
              <Pressable
                key={palette.id}
                style={({ pressed }) => [
                  s.paletteButton,
                  backgroundPaletteId === palette.id && s.paletteButtonSelected,
                  backgroundPaletteId === palette.id && { borderColor: colors.primary },
                  pressed && { opacity: 0.7 },
                ]}
                onPress={() => handleBackgroundChange(palette.id)}
              >
                <View style={[s.colorPreview, { backgroundColor: palette.backgroundLight }, { borderWidth: 1, borderColor: colors.border }]} />
                <Text style={[s.paletteName, { color: colors.foreground }]}>{palette.name}</Text>
                {backgroundPaletteId === palette.id && (
                  <View style={{ position: "absolute", top: 8, right: 8 }}>
                    <IconSymbol name="checkmark.circle.fill" size={20} color={colors.primary} />
                  </View>
                )}
              </Pressable>
            ))}
          </View>
        </View>

        {/* ─── Account ─── */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>👤 Account</Text>

          <Pressable
            onPress={handleLogout}
            style={({ pressed }) => ({
              padding: 16, borderRadius: 14, backgroundColor: `${colors.error}15`,
              borderWidth: 1, borderColor: `${colors.error}30`, alignItems: "center",
              opacity: pressed ? 0.8 : 1, marginBottom: 12,
            })}
          >
            <Text style={{ fontSize: 16, fontWeight: "700", color: colors.error }}>Sign Out</Text>
          </Pressable>

          <Pressable
            onPress={handleDeleteAccount}
            disabled={deleting}
            style={({ pressed }) => ({
              padding: 16, borderRadius: 14, backgroundColor: "transparent",
              alignItems: "center", opacity: pressed ? 0.6 : 1,
            })}
          >
            {deleting ? (
              <ActivityIndicator color={colors.error} />
            ) : (
              <Text style={{ fontSize: 14, fontWeight: "600", color: colors.error }}>Delete Account</Text>
            )}
          </Pressable>
        </View>

        {/* App Info */}
        <View style={{ alignItems: "center", paddingVertical: 20 }}>
          <Text style={{ fontSize: 12, color: colors.muted }}>AthleteLog v1.0.0</Text>
          <Text style={{ fontSize: 11, color: colors.muted, marginTop: 4 }}>Made with 💪</Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
