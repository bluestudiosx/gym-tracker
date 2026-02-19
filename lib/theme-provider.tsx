import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Appearance, View, useColorScheme as useSystemColorScheme } from "react-native";
import { colorScheme as nativewindColorScheme, vars } from "nativewind";

import { SchemeColors, type ColorScheme } from "@/constants/theme";
import { useThemeCustomization } from "./theme-customization-context";
import { getPaletteById } from "./color-palettes";
import { getContrastTextColor } from "./color-utils";

type ThemeContextValue = {
  colorScheme: ColorScheme;
  setColorScheme: (scheme: ColorScheme) => void;
  customPrimary?: string;
  customBackground?: string;
  customForeground?: string;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useSystemColorScheme() ?? "light";
  const [colorScheme, setColorSchemeState] = useState<ColorScheme>(systemScheme);
  const { primaryPaletteId, backgroundPaletteId } = useThemeCustomization();
  const [customPrimary, setCustomPrimary] = useState<string>();
  const [customBackground, setCustomBackground] = useState<string>();
  const [customForeground, setCustomForeground] = useState<string>();

  // Update custom colors when palettes change
  useEffect(() => {
    const primaryPalette = getPaletteById(primaryPaletteId, "primary");
    const backgroundPalette = getPaletteById(backgroundPaletteId, "background");
    if (primaryPalette) {
      setCustomPrimary(colorScheme === "dark" ? primaryPalette.primaryDark : primaryPalette.primaryLight);
    }
    if (backgroundPalette) {
      const bgColor = colorScheme === "dark" ? backgroundPalette.backgroundDark : backgroundPalette.backgroundLight;
      setCustomBackground(bgColor);
      // Derive foreground color based on background brightness
      setCustomForeground(getContrastTextColor(bgColor));
    }
  }, [primaryPaletteId, backgroundPaletteId, colorScheme]);

  const applyScheme = useCallback((scheme: ColorScheme) => {
    nativewindColorScheme.set(scheme);
    Appearance.setColorScheme?.(scheme);
    if (typeof document !== "undefined") {
      const root = document.documentElement;
      root.dataset.theme = scheme;
      root.classList.toggle("dark", scheme === "dark");
      const palette = SchemeColors[scheme];
      Object.entries(palette).forEach(([token, value]) => {
        // Override colors if custom palettes are set
        if (token === "primary" && customPrimary) {
          root.style.setProperty(`--color-${token}`, customPrimary);
        } else if (token === "background" && customBackground) {
          root.style.setProperty(`--color-${token}`, customBackground);
        } else if (token === "foreground" && customForeground) {
          root.style.setProperty(`--color-${token}`, customForeground);
        } else {
          root.style.setProperty(`--color-${token}`, value);
        }
      });
    }
  }, [customPrimary, customBackground, customForeground]);

  const setColorScheme = useCallback((scheme: ColorScheme) => {
    setColorSchemeState(scheme);
    applyScheme(scheme);
  }, [applyScheme]);

  useEffect(() => {
    applyScheme(colorScheme);
  }, [applyScheme, colorScheme, customPrimary, customBackground, customForeground]);

  const themeVariables = useMemo(
    () =>
      vars({
        "color-primary": customPrimary || SchemeColors[colorScheme].primary,
        "color-background": customBackground || SchemeColors[colorScheme].background,
        "color-surface": SchemeColors[colorScheme].surface,
        "color-foreground": customForeground || SchemeColors[colorScheme].foreground,
        "color-muted": SchemeColors[colorScheme].muted,
        "color-border": SchemeColors[colorScheme].border,
        "color-success": SchemeColors[colorScheme].success,
        "color-warning": SchemeColors[colorScheme].warning,
        "color-error": SchemeColors[colorScheme].error,
      }),
    [colorScheme, customPrimary, customBackground, customForeground],
  );

  const value = useMemo(
    () => ({
      colorScheme,
      setColorScheme,
      customPrimary,
      customBackground,
      customForeground,
    }),
    [colorScheme, setColorScheme, customPrimary, customBackground, customForeground],
  );

  return (
    <ThemeContext.Provider value={value}>
      <View style={[{ flex: 1 }, themeVariables]}>{children}</View>
    </ThemeContext.Provider>
  );
}

export function useThemeContext(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useThemeContext must be used within ThemeProvider");
  }
  return ctx;
}

export function useCustomThemeColors() {
  const { customPrimary, customBackground, customForeground } = useThemeContext();
  return { customPrimary, customBackground, customForeground };
}
