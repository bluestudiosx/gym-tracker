import { ScrollView, Text, View, Pressable, Platform, Alert } from "react-native";
import { useState, useEffect } from "react";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { TIP_OPTIONS, addTipTransaction, getTipStats, TipStats } from "@/lib/tips";

export default function SupportDeveloperScreen() {
  const colors = useDynamicColors();
  const [stats, setStats] = useState<TipStats | null>(null);
  const [selectedTip, setSelectedTip] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const tipStats = await getTipStats();
    setStats(tipStats);
  };

  const handleTip = async (tipId: string) => {
    const tip = TIP_OPTIONS.find((t) => t.id === tipId);
    if (!tip) return;

    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    setSelectedTip(tipId);
    setLoading(true);

    // Simulate payment processing
    setTimeout(async () => {
      try {
        await addTipTransaction(tip.amount, tip.message);
        await loadStats();
        setSelectedTip(null);
        setLoading(false);

        Alert.alert("Thank You! 🙏", `Your ${tip.label} tip has been received. Your support means everything!`, [
          { text: "Close", onPress: () => {} },
        ]);
      } catch (error) {
        setSelectedTip(null);
        setLoading(false);
        Alert.alert("Error", "Failed to process tip. Please try again.");
      }
    }, 1500);
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={{ marginBottom: 24 }}>
          <Text style={{ fontSize: 28, fontWeight: "800", color: colors.foreground }}>Support Developer</Text>
          <Text style={{ fontSize: 14, color: colors.muted, marginTop: 4 }}>
            Love AthleteLog? Help keep it free and ad-free
          </Text>
        </View>

        {/* Message */}
        <View
          style={{
            backgroundColor: `${colors.primary}08`,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: `${colors.primary}20`,
            padding: 16,
            marginBottom: 24,
          }}
        >
          <Text style={{ fontSize: 14, color: colors.foreground, lineHeight: 22 }}>
            AthleteLog is built with ❤️ to help athletes track their fitness journey. Your tips help cover hosting,
            development, and keep the app free for everyone.
          </Text>
        </View>

        {/* Tip Options */}
        <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 12 }}>
          CHOOSE YOUR SUPPORT LEVEL
        </Text>

        <View style={{ gap: 12, marginBottom: 24 }}>
          {TIP_OPTIONS.map((tip) => (
            <Pressable
              key={tip.id}
              onPress={() => handleTip(tip.id)}
              disabled={loading}
              style={({ pressed }) => ({
                backgroundColor: selectedTip === tip.id ? colors.primary : colors.surface,
                borderRadius: 16,
                borderWidth: 2,
                borderColor: selectedTip === tip.id ? colors.primary : colors.border,
                padding: 16,
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                opacity: pressed || loading ? 0.7 : 1,
              })}
            >
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "700",
                    color: selectedTip === tip.id ? "white" : colors.foreground,
                  }}
                >
                  {tip.emoji} {tip.label}
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    color: selectedTip === tip.id ? "rgba(255,255,255,0.7)" : colors.muted,
                    marginTop: 4,
                  }}
                >
                  {tip.message}
                </Text>
              </View>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "800",
                  color: selectedTip === tip.id ? "white" : colors.primary,
                  marginLeft: 12,
                }}
              >
                ${tip.amount.toFixed(2)}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Stats */}
        {stats && stats.totalCount > 0 && (
          <View
            style={{
              backgroundColor: colors.surface,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: colors.border,
              padding: 16,
              marginBottom: 24,
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 12 }}>
              COMMUNITY SUPPORT
            </Text>
            <View style={{ gap: 12 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={{ fontSize: 13, color: colors.muted }}>Total Raised</Text>
                <Text style={{ fontSize: 18, fontWeight: "800", color: colors.primary }}>
                  ${stats.totalAmount.toFixed(2)}
                </Text>
              </View>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={{ fontSize: 13, color: colors.muted }}>Number of Supporters</Text>
                <Text style={{ fontSize: 18, fontWeight: "800", color: colors.primary }}>{stats.totalCount}</Text>
              </View>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={{ fontSize: 13, color: colors.muted }}>Average Support</Text>
                <Text style={{ fontSize: 18, fontWeight: "800", color: colors.primary }}>
                  ${stats.averageAmount.toFixed(2)}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* FAQ */}
        <View>
          <Text style={{ fontSize: 13, fontWeight: "700", color: colors.muted, marginBottom: 12 }}>
            FREQUENTLY ASKED
          </Text>
          {[
            {
              q: "Is AthleteLog free?",
              a: "Yes! AthleteLog is completely free to download and use. Tips are optional and help support development.",
            },
            {
              q: "Will there be ads?",
              a: "Not if you support us! Tips help keep the app ad-free for everyone.",
            },
            {
              q: "Where does my tip go?",
              a: "Tips go directly to the developer to cover hosting costs, development, and new features.",
            },
            {
              q: "Can I get a refund?",
              a: "Tips are non-refundable but you can contact support if you have issues.",
            },
          ].map((faq, i) => (
            <View key={i} style={{ marginBottom: 16 }}>
              <Text style={{ fontSize: 13, fontWeight: "700", color: colors.foreground, marginBottom: 4 }}>
                {faq.q}
              </Text>
              <Text style={{ fontSize: 12, color: colors.muted, lineHeight: 18 }}>{faq.a}</Text>
            </View>
          ))}
        </View>

        {/* Gratitude */}
        <View
          style={{
            backgroundColor: `${colors.success}15`,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: `${colors.success}30`,
            padding: 16,
            marginTop: 24,
            alignItems: "center",
          }}
        >
          <Text style={{ fontSize: 28, marginBottom: 8 }}>🙏</Text>
          <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground, textAlign: "center" }}>
            Thank You for Supporting AthleteLog!
          </Text>
          <Text style={{ fontSize: 12, color: colors.muted, marginTop: 8, textAlign: "center" }}>
            Every tip helps us build better features and keep the app free for all athletes.
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
