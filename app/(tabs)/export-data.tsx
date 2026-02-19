import { ScrollView, Text, View, Pressable, Platform, Share, Alert } from "react-native";
import { useState } from "react";
import * as FileSystem from "expo-file-system/legacy";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { useWorkout } from "@/lib/workout-context";
import { workoutsToCSV } from "@/lib/reports";
import * as Haptics from "expo-haptics";

export default function ExportDataScreen() {
  const colors = useDynamicColors();
  const { workouts } = useWorkout();
  const [exporting, setExporting] = useState(false);

  const handleExportCSV = async () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExporting(true);

    try {
      const csv = workoutsToCSV(workouts);
      const filename = `gym-tracker-${new Date().toISOString().split("T")[0]}.csv`;

      if (Platform.OS === "web") {
        // Web: trigger download
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        Alert.alert("Success", "CSV file downloaded!");
      } else {
        // Mobile: save to documents
        const path = `${FileSystem.cacheDirectory}${filename}`;
        await FileSystem.writeAsStringAsync(path, csv);
        await Share.share({
          url: path,
          title: "Export Workout Data",
          message: `Exported ${workouts.length} workouts`,
        });
      }
    } catch (error) {
      console.error("Export error:", error);
      Alert.alert("Error", "Failed to export data");
    } finally {
      setExporting(false);
    }
  };

  const handleExportJSON = async () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExporting(true);

    try {
      const json = JSON.stringify(workouts, null, 2);
      const filename = `gym-tracker-backup-${new Date().toISOString().split("T")[0]}.json`;

      if (Platform.OS === "web") {
        const blob = new Blob([json], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        Alert.alert("Success", "JSON backup downloaded!");
      } else {
        const path = `${FileSystem.cacheDirectory}${filename}`;
        await FileSystem.writeAsStringAsync(path, json);
        await Share.share({
          url: path,
          title: "Backup Workout Data",
          message: `Backed up ${workouts.length} workouts`,
        });
      }
    } catch (error) {
      console.error("Backup error:", error);
      Alert.alert("Error", "Failed to create backup");
    } finally {
      setExporting(false);
    }
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={{ marginBottom: 24 }}>
          <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground }}>Export Data</Text>
          <Text style={{ fontSize: 14, color: colors.muted, marginTop: 4 }}>
            Download your workout history in various formats
          </Text>
        </View>

        {/* Info Card */}
        <View style={{
          backgroundColor: `${colors.primary}10`, borderRadius: 16, borderWidth: 1,
          borderColor: `${colors.primary}30`, padding: 16, marginBottom: 24,
        }}>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <Text style={{ fontSize: 20 }}>📊</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground }}>
                {workouts.length} Workouts Ready
              </Text>
              <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>
                Export all your training data for backup or analysis
              </Text>
            </View>
          </View>
        </View>

        {/* CSV Export */}
        <ExportCard
          title="CSV Format"
          description="Spreadsheet-compatible format. Perfect for analysis in Excel or Google Sheets."
          icon="📄"
          format=".csv"
          onPress={handleExportCSV}
          loading={exporting}
          colors={colors}
        />

        {/* JSON Backup */}
        <ExportCard
          title="JSON Backup"
          description="Complete backup of all workout data. Can be imported back later."
          icon="💾"
          format=".json"
          onPress={handleExportJSON}
          loading={exporting}
          colors={colors}
        />

        {/* Info Section */}
        <View style={{ marginTop: 32 }}>
          <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 12 }}>
            What's Included
          </Text>
          <View style={{
            backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1,
            borderColor: colors.border, padding: 16, gap: 12,
          }}>
            {[
              { icon: "🏋️", label: "All workouts and exercises" },
              { icon: "📸", label: "Photo metadata (URLs)" },
              { icon: "📊", label: "Personal records and stats" },
              { icon: "🎖️", label: "Medals and achievements" },
              { icon: "📝", label: "Workout notes and ratings" },
            ].map((item, i) => (
              <View key={i} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <Text style={{ fontSize: 16 }}>{item.icon}</Text>
                <Text style={{ fontSize: 14, color: colors.foreground }}>{item.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Privacy Notice */}
        <View style={{
          backgroundColor: `${colors.warning}08`, borderRadius: 16, borderWidth: 1,
          borderColor: `${colors.warning}20`, padding: 16, marginTop: 20,
        }}>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Text style={{ fontSize: 16 }}>🔒</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground, marginBottom: 4 }}>
                Your Data is Private
              </Text>
              <Text style={{ fontSize: 12, color: colors.muted, lineHeight: 18 }}>
                Exports are saved locally on your device. We never access or store your exported files.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function ExportCard({ title, description, icon, format, onPress, loading, colors }: {
  title: string; description: string; icon: string; format: string;
  onPress: () => void; loading: boolean; colors: any;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      style={({ pressed }) => ({
        backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1,
        borderColor: colors.border, padding: 16, marginBottom: 12,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 12 }}>
        <View style={{
          width: 48, height: 48, borderRadius: 12, backgroundColor: `${colors.primary}15`,
          alignItems: "center", justifyContent: "center",
        }}>
          <Text style={{ fontSize: 24 }}>{icon}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground }}>{title}</Text>
          <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>Format: {format}</Text>
        </View>
        <IconSymbol name="chevron.right" size={20} color={colors.muted} />
      </View>
      <Text style={{ fontSize: 13, color: colors.muted, lineHeight: 19 }}>{description}</Text>
      <View style={{
        backgroundColor: colors.primary, borderRadius: 10, paddingVertical: 10,
        alignItems: "center", marginTop: 12,
      }}>
        <Text style={{ fontSize: 14, fontWeight: "700", color: "#FFFFFF" }}>
          {loading ? "Exporting..." : `Download ${format}`}
        </Text>
      </View>
    </Pressable>
  );
}
