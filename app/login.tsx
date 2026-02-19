import { View, Text, Pressable, ActivityIndicator, Dimensions } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useDynamicColors } from "@/hooks/use-dynamic-colors";
import { startOAuthLogin } from "@/constants/oauth";
import { useState } from "react";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function LoginScreen() {
  const colors = useDynamicColors();
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      await startOAuthLogin();
    } catch (err) {
      console.error("Login failed:", err);
    } finally {
      // On web, page will redirect so loading stays true
      // On native, the app will reopen via deep link
      setTimeout(() => setLoading(false), 5000);
    }
  };

  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 32,
          backgroundColor: colors.background,
        }}
      >
        {/* App Icon */}
        <View
          style={{
            width: 100,
            height: 100,
            borderRadius: 24,
            backgroundColor: colors.primary,
            justifyContent: "center",
            alignItems: "center",
            marginBottom: 24,
            shadowColor: colors.primary,
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.3,
            shadowRadius: 16,
            elevation: 8,
          }}
        >
          <Text style={{ fontSize: 48 }}>💪</Text>
        </View>

        {/* App Name */}
        <Text
          style={{
            fontSize: 36,
            fontWeight: "900",
            color: colors.foreground,
            marginBottom: 8,
            textAlign: "center",
          }}
        >
          AthleteLog
        </Text>

        {/* Tagline */}
        <Text
          style={{
            fontSize: 16,
            color: colors.muted,
            textAlign: "center",
            marginBottom: 48,
            lineHeight: 24,
            maxWidth: 280,
          }}
        >
          Track your workouts, earn medals, and crush your fitness goals
        </Text>

        {/* Features */}
        <View style={{ marginBottom: 48, width: "100%", maxWidth: 300 }}>
          {[
            { icon: "🏋️", text: "Log gym & running workouts" },
            { icon: "📸", text: "Attach progress photos" },
            { icon: "🏅", text: "Earn medals for consistency" },
            { icon: "📊", text: "Track your stats & PRs" },
          ].map((feature, idx) => (
            <View
              key={idx}
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <Text style={{ fontSize: 24, marginRight: 16 }}>{feature.icon}</Text>
              <Text
                style={{
                  fontSize: 15,
                  color: colors.foreground,
                  fontWeight: "500",
                }}
              >
                {feature.text}
              </Text>
            </View>
          ))}
        </View>

        {/* Login Button */}
        <Pressable
          onPress={handleLogin}
          disabled={loading}
          style={({ pressed }) => ({
            width: "100%",
            maxWidth: 300,
            backgroundColor: loading ? `${colors.primary}80` : colors.primary,
            paddingVertical: 16,
            borderRadius: 14,
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "row",
            opacity: pressed ? 0.9 : 1,
            transform: [{ scale: pressed ? 0.98 : 1 }],
            shadowColor: colors.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 4,
          })}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text
              style={{
                fontSize: 17,
                fontWeight: "700",
                color: "#FFFFFF",
              }}
            >
              Sign In to Get Started
            </Text>
          )}
        </Pressable>

        {/* Terms */}
        <Text
          style={{
            fontSize: 12,
            color: colors.muted,
            textAlign: "center",
            marginTop: 20,
            lineHeight: 18,
            maxWidth: 280,
          }}
        >
          By signing in, you agree to our Terms of Service and Privacy Policy
        </Text>
      </View>
    </ScreenContainer>
  );
}
