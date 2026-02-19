import { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Platform,
  RefreshControl,
} from "react-native";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/use-auth";

type Category = "volume" | "distance" | "consistency";
type RegionFilter = "world" | "country" | "state" | "city";

const CATEGORIES: { key: Category; label: string; icon: string; unit: string }[] = [
  { key: "volume", label: "Top Lifters", icon: "dumbbell.fill", unit: "kg" },
  { key: "distance", label: "Top Runners", icon: "figure.run", unit: "km" },
  { key: "consistency", label: "Most Consistent", icon: "flame.fill", unit: "day streak" },
];

const REGION_FILTERS: { key: RegionFilter; label: string }[] = [
  { key: "world", label: "World" },
  { key: "country", label: "Country" },
  { key: "state", label: "State" },
  { key: "city", label: "City" },
];

interface LeaderboardEntry {
  userId: number;
  userName: string | null;
  displayName: string | null;
  avatarUrl: string | null;
  country: string | null;
  state: string | null;
  city: string | null;
  totalVolume: number;
  totalDistance: number;
  totalGymWorkouts: number;
  totalRunWorkouts: number;
  totalWorkouts: number;
  currentStreak: number;
  longestStreak: number;
  bestPaceSeconds: number | null;
  exerciseBests: any;
}

export default function LeaderboardScreen() {
  const colors = useDynamicColors();
  const { user } = useAuth();
  const [category, setCategory] = useState<Category>("volume");
  const [regionFilter, setRegionFilter] = useState<RegionFilter>("world");
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [myProfile, setMyProfile] = useState<any>(null);

  // Fetch profile for region filtering
  const profileQuery = trpc.profile.get.useQuery(undefined, {
    enabled: !!user,
  });

  // Sync profile data to local state
  useEffect(() => {
    if (profileQuery.data) {
      setMyProfile(profileQuery.data);
    }
  }, [profileQuery.data]);

  const fetchLeaderboard = useCallback(async () => {
    try {
      const params: any = { category, limit: 50 };
      if (regionFilter !== "world" && myProfile) {
        if (regionFilter === "country" && myProfile.country) params.country = myProfile.country;
        if (regionFilter === "state" && myProfile.state) {
          params.country = myProfile.country;
          params.state = myProfile.state;
        }
        if (regionFilter === "city" && myProfile.city) {
          params.country = myProfile.country;
          params.state = myProfile.state;
          params.city = myProfile.city;
        }
      }
      // Use tRPC query
      const data = await (trpc as any).leaderboard.get.query(params);
      setEntries(data || []);
    } catch (error) {
      console.warn("[Leaderboard] Failed to fetch:", error);
      setEntries([]);
    }
  }, [category, regionFilter, myProfile]);

  useEffect(() => {
    setLoading(true);
    fetchLeaderboard().finally(() => setLoading(false));
  }, [fetchLeaderboard]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchLeaderboard();
    setRefreshing(false);
  }, [fetchLeaderboard]);

  const getValue = (entry: LeaderboardEntry): string => {
    switch (category) {
      case "volume":
        return entry.totalVolume >= 1000
          ? `${(entry.totalVolume / 1000).toFixed(1)}t`
          : `${Math.round(entry.totalVolume).toLocaleString()} kg`;
      case "distance":
        return `${(entry.totalDistance || 0).toFixed(1)} km`;
      case "consistency":
        return `${entry.longestStreak || 0} days`;
    }
  };

  const getSubtext = (entry: LeaderboardEntry): string => {
    switch (category) {
      case "volume":
        return `${entry.totalGymWorkouts || 0} workouts`;
      case "distance":
        return `${entry.totalRunWorkouts || 0} runs`;
      case "consistency":
        return `${entry.totalWorkouts || 0} total workouts`;
    }
  };

  const getRankColor = (rank: number): string => {
    if (rank === 1) return "#FFD700";
    if (rank === 2) return "#C0C0C0";
    if (rank === 3) return "#CD7F32";
    return colors.muted;
  };

  const getRankEmoji = (rank: number): string => {
    if (rank === 1) return "🥇";
    if (rank === 2) return "🥈";
    if (rank === 3) return "🥉";
    return `#${rank}`;
  };

  const renderEntry = ({ item, index }: { item: LeaderboardEntry; index: number }) => {
    const rank = index + 1;
    const isMe = user && item.userId === user.id;
    const name = item.displayName || item.userName || "Anonymous";
    const location = [item.city, item.state, item.country].filter(Boolean).join(", ");

    return (
      <View
        style={[
          styles.entryRow,
          {
            backgroundColor: isMe ? `${colors.primary}12` : colors.surface,
            borderColor: isMe ? colors.primary : colors.border,
            borderWidth: isMe ? 2 : 1,
          },
        ]}
      >
        {/* Rank */}
        <View style={styles.rankContainer}>
          {rank <= 3 ? (
            <Text style={styles.rankEmoji}>{getRankEmoji(rank)}</Text>
          ) : (
            <Text style={[styles.rankNumber, { color: colors.muted }]}>{rank}</Text>
          )}
        </View>

        {/* Avatar */}
        <View
          style={[
            styles.avatar,
            { backgroundColor: rank <= 3 ? getRankColor(rank) : colors.primary },
          ]}
        >
          <Text style={styles.avatarText}>{name.charAt(0).toUpperCase()}</Text>
        </View>

        {/* Info */}
        <View style={styles.infoContainer}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Text
              style={[styles.name, { color: colors.foreground }]}
              numberOfLines={1}
            >
              {name}
            </Text>
            {isMe && (
              <View
                style={[styles.youBadge, { backgroundColor: colors.primary }]}
              >
                <Text style={styles.youBadgeText}>YOU</Text>
              </View>
            )}
          </View>
          {location ? (
            <Text style={[styles.location, { color: colors.muted }]} numberOfLines={1}>
              {location}
            </Text>
          ) : null}
          <Text style={[styles.subtext, { color: colors.muted }]}>{getSubtext(item)}</Text>
        </View>

        {/* Value */}
        <View style={styles.valueContainer}>
          <Text style={[styles.value, { color: colors.primary }]}>{getValue(item)}</Text>
        </View>
      </View>
    );
  };

  const noLocationSet = regionFilter !== "world" && !myProfile?.country;

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 }}>
        <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground }}>
          Leaderboard
        </Text>
        <Text style={{ fontSize: 14, color: colors.muted, marginTop: 2 }}>
          Compete with athletes worldwide
        </Text>
      </View>

      {/* Category Tabs */}
      <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
        <View style={{ flexDirection: "row", gap: 8 }}>
          {CATEGORIES.map((cat) => (
            <Pressable
              key={cat.key}
              onPress={() => {
                setCategory(cat.key);
                if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={({ pressed }) => ({
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                paddingVertical: 10,
                borderRadius: 12,
                backgroundColor: category === cat.key ? colors.primary : colors.surface,
                borderWidth: 1,
                borderColor: category === cat.key ? colors.primary : colors.border,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <IconSymbol
                name={cat.icon as any}
                size={16}
                color={category === cat.key ? "#FFFFFF" : colors.muted}
              />
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "700",
                  color: category === cat.key ? "#FFFFFF" : colors.muted,
                }}
                numberOfLines={1}
              >
                {cat.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Region Filter */}
      <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <View
          style={{
            flexDirection: "row",
            backgroundColor: colors.surface,
            borderRadius: 10,
            padding: 3,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          {REGION_FILTERS.map((rf) => (
            <Pressable
              key={rf.key}
              onPress={() => {
                setRegionFilter(rf.key);
                if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={({ pressed }) => ({
                flex: 1,
                paddingVertical: 8,
                borderRadius: 8,
                alignItems: "center",
                backgroundColor: regionFilter === rf.key ? colors.primary : "transparent",
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "600",
                  color: regionFilter === rf.key ? "#FFFFFF" : colors.muted,
                }}
              >
                {rf.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Content */}
      {loading ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ color: colors.muted, marginTop: 12, fontSize: 14 }}>
            Loading rankings...
          </Text>
        </View>
      ) : noLocationSet ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 40 }}>
          <IconSymbol name="info.circle" size={48} color={colors.muted} />
          <Text
            style={{
              color: colors.foreground,
              fontSize: 18,
              fontWeight: "700",
              marginTop: 16,
              textAlign: "center",
            }}
          >
            Set Your Location
          </Text>
          <Text
            style={{
              color: colors.muted,
              fontSize: 14,
              marginTop: 8,
              textAlign: "center",
              lineHeight: 20,
            }}
          >
            Update your profile with your country, state, and city to see local leaderboards.
          </Text>
        </View>
      ) : entries.length === 0 ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 40 }}>
          <IconSymbol name="trophy.fill" size={48} color={colors.muted} />
          <Text
            style={{
              color: colors.foreground,
              fontSize: 18,
              fontWeight: "700",
              marginTop: 16,
              textAlign: "center",
            }}
          >
            No Rankings Yet
          </Text>
          <Text
            style={{
              color: colors.muted,
              fontSize: 14,
              marginTop: 8,
              textAlign: "center",
              lineHeight: 20,
            }}
          >
            Be the first to log workouts and claim the top spot!
          </Text>
        </View>
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(item) => String(item.userId)}
          renderItem={renderEntry}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  entryRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
  },
  rankContainer: {
    width: 36,
    alignItems: "center",
  },
  rankEmoji: {
    fontSize: 22,
  },
  rankNumber: {
    fontSize: 16,
    fontWeight: "700",
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  avatarText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  infoContainer: {
    flex: 1,
    marginLeft: 12,
  },
  name: {
    fontSize: 15,
    fontWeight: "700",
  },
  location: {
    fontSize: 12,
    marginTop: 1,
  },
  subtext: {
    fontSize: 12,
    marginTop: 2,
  },
  valueContainer: {
    alignItems: "flex-end",
    marginLeft: 8,
  },
  value: {
    fontSize: 16,
    fontWeight: "800",
  },
  youBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  youBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#FFFFFF",
  },
});
