import {
  Dimensions,
  FlatList,
  Image,
  Modal,
  Platform,
  Pressable,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { useState } from "react";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { useWorkout } from "@/lib/workout-context";
import { formatDate } from "@/lib/helpers";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const PHOTO_SIZE = (SCREEN_WIDTH - 40 - 8) / 3;

interface PhotoItem {
  uri: string;
  workoutId: string;
  workoutName: string;
  date: string;
}

export default function PhotosScreen() {
  const colors = useDynamicColors();
  const { workouts } = useWorkout();
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoItem | null>(null);

  const allPhotos: PhotoItem[] = workouts
    .flatMap((w) =>
      w.photoUris.map((uri) => ({
        uri,
        workoutId: w.id,
        workoutName: w.name,
        date: w.date,
      }))
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <ScreenContainer>
      <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 }}>
        <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground }}>
          Progress Photos
        </Text>
        <Text style={{ fontSize: 14, color: colors.muted, marginTop: 4 }}>
          {allPhotos.length} photo{allPhotos.length !== 1 ? "s" : ""} across {workouts.filter((w) => w.photoUris.length > 0).length} workouts
        </Text>
      </View>

      {allPhotos.length === 0 ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 32 }}>
          <Text style={{ fontSize: 56, marginBottom: 16 }}>📷</Text>
          <Text style={{ fontSize: 18, fontWeight: "700", color: colors.foreground, marginBottom: 8 }}>
            No photos yet
          </Text>
          <Text style={{ fontSize: 14, color: colors.muted, textAlign: "center", marginBottom: 24 }}>
            Add photos to your workouts to track your visual progress over time!
          </Text>
          <Pressable
            style={({ pressed }) => ({
              backgroundColor: colors.primary,
              paddingHorizontal: 24,
              paddingVertical: 14,
              borderRadius: 14,
              opacity: pressed ? 0.85 : 1,
            })}
            onPress={() => router.push("/workout/new" as never)}
          >
            <Text style={{ color: "#FFFFFF", fontWeight: "700", fontSize: 15 }}>Start a Workout</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={allPhotos}
          keyExtractor={(item, index) => `${item.workoutId}-${index}`}
          numColumns={3}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
          columnWrapperStyle={{ gap: 4, marginBottom: 4 }}
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
              onPress={() => setSelectedPhoto(item)}
            >
              <View style={{ position: "relative" }}>
                <Image
                  source={{ uri: item.uri }}
                  style={{ width: PHOTO_SIZE, height: PHOTO_SIZE, borderRadius: 8 }}
                  resizeMode="cover"
                />
                <View style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  backgroundColor: "rgba(0,0,0,0.45)",
                  borderBottomLeftRadius: 8,
                  borderBottomRightRadius: 8,
                  paddingVertical: 3,
                  paddingHorizontal: 5,
                }}>
                  <Text style={{ fontSize: 9, color: "#FFFFFF", fontWeight: "600" }} numberOfLines={1}>
                    {formatDate(item.date)}
                  </Text>
                </View>
              </View>
            </Pressable>
          )}
          showsVerticalScrollIndicator={false}
        />
      )}

      {selectedPhoto && (
        <Modal transparent animationType="fade" visible>
          <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.97)" }}>
            <Pressable
              style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
              onPress={() => setSelectedPhoto(null)}
            >
              <Image
                source={{ uri: selectedPhoto.uri }}
                style={{ width: "100%", height: "75%" }}
                resizeMode="contain"
              />
            </Pressable>
            <View style={{
              paddingHorizontal: 20,
              paddingBottom: Platform.OS === "ios" ? 40 : 20,
              paddingTop: 16,
              borderTopWidth: 1,
              borderTopColor: "rgba(255,255,255,0.1)",
            }}>
              <Text style={{ fontSize: 16, fontWeight: "700", color: "#FFFFFF" }}>{selectedPhoto.workoutName}</Text>
              <Text style={{ fontSize: 13, color: "rgba(255,255,255,0.6)", marginTop: 4 }}>{formatDate(selectedPhoto.date)}</Text>
              <Pressable
                style={({ pressed }) => ({
                  marginTop: 12,
                  backgroundColor: `${colors.primary}33`,
                  borderRadius: 10,
                  paddingVertical: 10,
                  alignItems: "center",
                  opacity: pressed ? 0.7 : 1,
                })}
                onPress={() => {
                  setSelectedPhoto(null);
                  router.push(`/workout/${selectedPhoto.workoutId}` as never);
                }}
              >
                <Text style={{ color: colors.primary, fontWeight: "600", fontSize: 14 }}>View Workout →</Text>
              </Pressable>
            </View>
            <Pressable
              style={{
                position: "absolute",
                top: 60,
                right: 20,
                backgroundColor: "rgba(255,255,255,0.15)",
                borderRadius: 20,
                padding: 8,
              }}
              onPress={() => setSelectedPhoto(null)}
            >
              <IconSymbol name="xmark" size={20} color="#FFFFFF" />
            </Pressable>
          </View>
        </Modal>
      )}
    </ScreenContainer>
  );
}
