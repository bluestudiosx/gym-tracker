import { useEffect, useState } from "react";
import { FlatList, Pressable, Text, View, Dimensions, Platform } from "react-native";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { useWorkout } from "@/lib/workout-context";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const PHOTO_SIZE = (SCREEN_WIDTH - 52) / 2;

interface PhotoEntry {
  uri: string;
  date: string;
  workoutName: string;
}

export default function CompareScreen() {
  const colors = useDynamicColors();
  const { workouts } = useWorkout();
  const [photos, setPhotos] = useState<PhotoEntry[]>([]);
  const [beforePhoto, setBeforePhoto] = useState<PhotoEntry | null>(null);
  const [afterPhoto, setAfterPhoto] = useState<PhotoEntry | null>(null);
  const [selectingFor, setSelectingFor] = useState<"before" | "after" | null>(null);

  useEffect(() => {
    const allPhotos: PhotoEntry[] = [];
    for (const w of workouts) {
      for (const uri of w.photoUris || []) {
        allPhotos.push({ uri, date: w.date, workoutName: w.name });
      }
    }
    allPhotos.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    setPhotos(allPhotos);
  }, [workouts]);

  function selectPhoto(photo: PhotoEntry) {
    if (selectingFor === "before") {
      setBeforePhoto(photo);
      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else if (selectingFor === "after") {
      setAfterPhoto(photo);
      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectingFor(null);
  }

  function formatDate(dateStr: string) {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function getDaysBetween() {
    if (!beforePhoto || !afterPhoto) return null;
    const diff = Math.abs(new Date(afterPhoto.date).getTime() - new Date(beforePhoto.date).getTime());
    return Math.round(diff / (1000 * 60 * 60 * 24));
  }

  return (
    <ScreenContainer className="flex-1">
      <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 }}>
        <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground }}>
          Before & After
        </Text>
        <Text style={{ fontSize: 14, color: colors.muted, marginTop: 4 }}>
          Compare your progress photos side by side
        </Text>
      </View>

      {/* Comparison View */}
      <View style={{
        flexDirection: "row",
        paddingHorizontal: 20,
        gap: 12,
        marginBottom: 16,
      }}>
        {/* Before */}
        <Pressable
          style={({ pressed }) => ({
            flex: 1,
            height: PHOTO_SIZE * 1.3,
            borderRadius: 16,
            borderWidth: 2,
            borderColor: selectingFor === "before" ? colors.primary : (beforePhoto ? colors.border : `${colors.primary}40`),
            borderStyle: beforePhoto ? "solid" : "dashed",
            overflow: "hidden",
            backgroundColor: colors.surface,
            opacity: pressed ? 0.8 : 1,
          })}
          onPress={() => {
            setSelectingFor("before");
            if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }}
        >
          {beforePhoto ? (
            <>
              <Image
                source={{ uri: beforePhoto.uri }}
                style={{ width: "100%", height: "100%" }}
                contentFit="cover"
              />
              <View style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                backgroundColor: "rgba(0,0,0,0.6)",
                paddingHorizontal: 10,
                paddingVertical: 8,
              }}>
                <Text style={{ fontSize: 11, fontWeight: "700", color: "#FFFFFF" }}>BEFORE</Text>
                <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.8)" }}>
                  {formatDate(beforePhoto.date)}
                </Text>
              </View>
            </>
          ) : (
            <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 8 }}>
              <Text style={{ fontSize: 32 }}>📷</Text>
              <Text style={{ fontSize: 14, fontWeight: "700", color: colors.primary }}>Before</Text>
              <Text style={{ fontSize: 11, color: colors.muted }}>Tap to select</Text>
            </View>
          )}
        </Pressable>

        {/* After */}
        <Pressable
          style={({ pressed }) => ({
            flex: 1,
            height: PHOTO_SIZE * 1.3,
            borderRadius: 16,
            borderWidth: 2,
            borderColor: selectingFor === "after" ? colors.success : (afterPhoto ? colors.border : `${colors.success}40`),
            borderStyle: afterPhoto ? "solid" : "dashed",
            overflow: "hidden",
            backgroundColor: colors.surface,
            opacity: pressed ? 0.8 : 1,
          })}
          onPress={() => {
            setSelectingFor("after");
            if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }}
        >
          {afterPhoto ? (
            <>
              <Image
                source={{ uri: afterPhoto.uri }}
                style={{ width: "100%", height: "100%" }}
                contentFit="cover"
              />
              <View style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                backgroundColor: "rgba(0,0,0,0.6)",
                paddingHorizontal: 10,
                paddingVertical: 8,
              }}>
                <Text style={{ fontSize: 11, fontWeight: "700", color: "#FFFFFF" }}>AFTER</Text>
                <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.8)" }}>
                  {formatDate(afterPhoto.date)}
                </Text>
              </View>
            </>
          ) : (
            <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 8 }}>
              <Text style={{ fontSize: 32 }}>📷</Text>
              <Text style={{ fontSize: 14, fontWeight: "700", color: colors.success }}>After</Text>
              <Text style={{ fontSize: 11, color: colors.muted }}>Tap to select</Text>
            </View>
          )}
        </Pressable>
      </View>

      {/* Days between */}
      {beforePhoto && afterPhoto && (
        <View style={{
          marginHorizontal: 20,
          backgroundColor: `${colors.primary}12`,
          borderRadius: 12,
          padding: 14,
          alignItems: "center",
          marginBottom: 16,
        }}>
          <Text style={{ fontSize: 22, fontWeight: "800", color: colors.primary }}>
            {getDaysBetween()} days
          </Text>
          <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>between photos</Text>
        </View>
      )}

      {/* Selecting indicator */}
      {selectingFor && (
        <View style={{
          marginHorizontal: 20,
          backgroundColor: selectingFor === "before" ? `${colors.primary}15` : `${colors.success}15`,
          borderRadius: 12,
          padding: 12,
          marginBottom: 12,
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
        }}>
          <Text style={{ fontSize: 16 }}>👆</Text>
          <Text style={{
            fontSize: 14,
            fontWeight: "600",
            color: selectingFor === "before" ? colors.primary : colors.success,
          }}>
            Select a photo for "{selectingFor}" from below
          </Text>
        </View>
      )}

      {/* Photo grid */}
      <View style={{ paddingHorizontal: 20, marginBottom: 8 }}>
        <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, letterSpacing: 0.5 }}>
          YOUR PROGRESS PHOTOS ({photos.length})
        </Text>
      </View>

      {photos.length === 0 ? (
        <View style={{
          marginHorizontal: 20,
          backgroundColor: colors.surface,
          borderRadius: 16,
          padding: 24,
          alignItems: "center",
          borderWidth: 1,
          borderColor: colors.border,
        }}>
          <Text style={{ fontSize: 40, marginBottom: 12 }}>📸</Text>
          <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 6 }}>
            No Photos Yet
          </Text>
          <Text style={{ fontSize: 13, color: colors.muted, textAlign: "center", lineHeight: 20 }}>
            Attach photos to your workouts to compare your progress over time.
          </Text>
        </View>
      ) : (
        <FlatList
          data={photos}
          keyExtractor={(item, index) => `${item.uri}_${index}`}
          numColumns={3}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
          columnWrapperStyle={{ gap: 4, marginBottom: 4 }}
          renderItem={({ item }) => {
            const isSelected =
              (beforePhoto?.uri === item.uri && beforePhoto?.date === item.date) ||
              (afterPhoto?.uri === item.uri && afterPhoto?.date === item.date);
            const photoWidth = (SCREEN_WIDTH - 48) / 3;
            return (
              <Pressable
                style={({ pressed }) => ({
                  width: photoWidth,
                  height: photoWidth,
                  borderRadius: 10,
                  overflow: "hidden",
                  borderWidth: isSelected ? 3 : 0,
                  borderColor: isSelected
                    ? (beforePhoto?.uri === item.uri ? colors.primary : colors.success)
                    : "transparent",
                  opacity: pressed ? 0.7 : 1,
                })}
                onPress={() => selectingFor ? selectPhoto(item) : setSelectingFor("before")}
              >
                <Image
                  source={{ uri: item.uri }}
                  style={{ width: "100%", height: "100%" }}
                  contentFit="cover"
                />
                <View style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  backgroundColor: "rgba(0,0,0,0.5)",
                  paddingHorizontal: 4,
                  paddingVertical: 3,
                }}>
                  <Text style={{ fontSize: 9, color: "#FFFFFF", fontWeight: "600" }}>
                    {formatDate(item.date)}
                  </Text>
                </View>
              </Pressable>
            );
          }}
        />
      )}
    </ScreenContainer>
  );
}
