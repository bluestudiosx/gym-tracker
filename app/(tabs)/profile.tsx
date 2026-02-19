import { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Platform,
  Alert,
  KeyboardAvoidingView,
} from "react-native";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { useWorkout } from "@/lib/workout-context";
import { formatDuration } from "@/lib/helpers";

export default function ProfileScreen() {
  const colors = useDynamicColors();
  const { user } = useAuth();
  const { stats, workouts } = useWorkout();

  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [country, setCountry] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Fetch existing profile
  const profileQuery = trpc.profile.get.useQuery(undefined, {
    enabled: !!user,
  });

  useEffect(() => {
    if (profileQuery.data && !loaded) {
      const p = profileQuery.data;
      setDisplayName(p.displayName || "");
      setBio(p.bio || "");
      setCountry(p.country || "");
      setState(p.state || "");
      setCity(p.city || "");
      setLoaded(true);
    }
  }, [profileQuery.data, loaded]);

  const markChanged = () => setHasChanges(true);

  const handleSave = async () => {
    try {
      setSaving(true);
      if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await (trpc as any).profile.update.mutate({
        displayName: displayName.trim() || undefined,
        bio: bio.trim() || undefined,
        country: country.trim() || undefined,
        state: state.trim() || undefined,
        city: city.trim() || undefined,
      });
      setHasChanges(false);
      if (Platform.OS === "web") {
        alert("Profile saved!");
      } else {
        Alert.alert("Saved", "Your profile has been updated.");
      }
    } catch (error) {
      console.error("[Profile] Save failed:", error);
      if (Platform.OS === "web") {
        alert("Failed to save profile. Please try again.");
      } else {
        Alert.alert("Error", "Failed to save profile. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  // Calculate stats
  const gymWorkouts = workouts.filter((w) => w.type === "gym").length;
  const runWorkouts = workouts.filter((w) => w.type === "running").length;
  const totalVolume = workouts.reduce((sum, w) => sum + (w.totalVolumeKg || 0), 0);
  const totalDistance = workouts
    .filter((w) => w.type === "running")
    .reduce((sum, w) => sum + (w.distance || 0), 0);
  const totalDuration = workouts.reduce((sum, w) => sum + (w.durationSeconds || 0), 0);

  const initials = (displayName || user?.name || user?.email || "U").charAt(0).toUpperCase();

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={{ marginBottom: 24 }}>
            <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground }}>
              Profile
            </Text>
            <Text style={{ fontSize: 14, color: colors.muted, marginTop: 2 }}>
              Your public profile visible on leaderboards
            </Text>
          </View>

          {/* Avatar & Name */}
          <View style={{ alignItems: "center", marginBottom: 28 }}>
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 40,
                backgroundColor: colors.primary,
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <Text style={{ fontSize: 32, fontWeight: "800", color: "#FFFFFF" }}>
                {initials}
              </Text>
            </View>
            <Text style={{ fontSize: 20, fontWeight: "700", color: colors.foreground }}>
              {displayName || user?.name || "Set your name"}
            </Text>
            {user?.email && (
              <Text style={{ fontSize: 13, color: colors.muted, marginTop: 2 }}>
                {user.email}
              </Text>
            )}
          </View>

          {/* Stats Summary */}
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 10,
              marginBottom: 28,
            }}
          >
            {[
              { label: "Workouts", value: String(stats.totalWorkouts), icon: "dumbbell.fill" },
              { label: "Streak", value: `${stats.currentStreak}d`, icon: "flame.fill" },
              {
                label: "Volume",
                value: totalVolume >= 1000 ? `${(totalVolume / 1000).toFixed(1)}t` : `${Math.round(totalVolume)}kg`,
                icon: "bolt.fill",
              },
              { label: "Distance", value: `${totalDistance.toFixed(1)}km`, icon: "figure.run" },
            ].map((stat) => (
              <View
                key={stat.label}
                style={{
                  flex: 1,
                  minWidth: "45%",
                  backgroundColor: colors.surface,
                  borderRadius: 14,
                  padding: 14,
                  borderWidth: 1,
                  borderColor: colors.border,
                  alignItems: "center",
                }}
              >
                <IconSymbol name={stat.icon as any} size={20} color={colors.primary} />
                <Text
                  style={{
                    fontSize: 20,
                    fontWeight: "800",
                    color: colors.foreground,
                    marginTop: 6,
                  }}
                >
                  {stat.value}
                </Text>
                <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>
                  {stat.label}
                </Text>
              </View>
            ))}
          </View>

          {/* Edit Profile Form */}
          <View style={{ marginBottom: 20 }}>
            <Text
              style={{
                fontSize: 16,
                fontWeight: "700",
                color: colors.foreground,
                marginBottom: 16,
                letterSpacing: 0.5,
              }}
            >
              Edit Profile
            </Text>

            {/* Display Name */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.muted }]}>Display Name</Text>
              <TextInput
                value={displayName}
                onChangeText={(t) => { setDisplayName(t); markChanged(); }}
                placeholder="Your name on leaderboards"
                placeholderTextColor={`${colors.muted}80`}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surface,
                    color: colors.foreground,
                    borderColor: colors.border,
                  },
                ]}
                returnKeyType="done"
              />
            </View>

            {/* Bio */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.muted }]}>Bio</Text>
              <TextInput
                value={bio}
                onChangeText={(t) => { setBio(t); markChanged(); }}
                placeholder="Tell others about yourself"
                placeholderTextColor={`${colors.muted}80`}
                multiline
                numberOfLines={3}
                style={[
                  styles.input,
                  styles.textArea,
                  {
                    backgroundColor: colors.surface,
                    color: colors.foreground,
                    borderColor: colors.border,
                  },
                ]}
              />
            </View>

            {/* Location Section */}
            <Text
              style={{
                fontSize: 14,
                fontWeight: "700",
                color: colors.foreground,
                marginTop: 20,
                marginBottom: 4,
              }}
            >
              Location
            </Text>
            <Text style={{ fontSize: 12, color: colors.muted, marginBottom: 12 }}>
              Used for regional leaderboard rankings
            </Text>

            {/* Country */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.muted }]}>Country</Text>
              <TextInput
                value={country}
                onChangeText={(t) => { setCountry(t); markChanged(); }}
                placeholder="e.g. United States"
                placeholderTextColor={`${colors.muted}80`}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surface,
                    color: colors.foreground,
                    borderColor: colors.border,
                  },
                ]}
                returnKeyType="done"
              />
            </View>

            {/* State */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.muted }]}>State / Province</Text>
              <TextInput
                value={state}
                onChangeText={(t) => { setState(t); markChanged(); }}
                placeholder="e.g. California"
                placeholderTextColor={`${colors.muted}80`}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surface,
                    color: colors.foreground,
                    borderColor: colors.border,
                  },
                ]}
                returnKeyType="done"
              />
            </View>

            {/* City */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.muted }]}>City</Text>
              <TextInput
                value={city}
                onChangeText={(t) => { setCity(t); markChanged(); }}
                placeholder="e.g. Los Angeles"
                placeholderTextColor={`${colors.muted}80`}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surface,
                    color: colors.foreground,
                    borderColor: colors.border,
                  },
                ]}
                returnKeyType="done"
              />
            </View>
          </View>

          {/* Save Button */}
          <Pressable
            onPress={handleSave}
            disabled={saving || !hasChanges}
            style={({ pressed }) => ({
              backgroundColor: hasChanges ? colors.primary : `${colors.primary}40`,
              paddingVertical: 16,
              borderRadius: 14,
              alignItems: "center",
              opacity: pressed ? 0.8 : 1,
              marginTop: 8,
            })}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={{ fontSize: 16, fontWeight: "700", color: "#FFFFFF" }}>
                {hasChanges ? "Save Profile" : "No Changes"}
              </Text>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  fieldGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
});
