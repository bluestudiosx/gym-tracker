import { useMemo } from "react";
import { Colors, type ColorScheme, type ThemeColorPalette } from "@/constants/theme";
import { useColorScheme } from "./use-color-scheme";
import { useCustomThemeColors } from "@/lib/theme-provider";

/**
 * Returns the current theme's color palette with custom overrides applied.
 * This hook respects user-selected color customizations.
 */
export function useDynamicColors(colorSchemeOverride?: ColorScheme): ThemeColorPalette {
  const colorSchema = useColorScheme();
  const scheme = (colorSchemeOverride ?? colorSchema ?? "light") as ColorScheme;
  const baseColors = Colors[scheme];
  const { customPrimary, customBackground, customForeground } = useCustomThemeColors();

  return useMemo(() => {
    return {
      ...baseColors,
      primary: customPrimary || baseColors.primary,
      background: customBackground || baseColors.background,
      foreground: customForeground || baseColors.foreground,
      text: customForeground || baseColors.text,
      tint: customPrimary || baseColors.tint,
      tabIconSelected: customPrimary || baseColors.tabIconSelected,
    };
  }, [baseColors, customPrimary, customBackground, customForeground]);
}
