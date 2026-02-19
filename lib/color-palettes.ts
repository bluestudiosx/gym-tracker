/**
 * Predefined color palettes for the app.
 * Each palette defines a primary (accent) color and a background color pair.
 * Users can mix and match these to customize their app appearance.
 */

export interface ColorPalette {
  id: string;
  name: string;
  primaryLight: string;
  primaryDark: string;
  backgroundLight: string;
  backgroundDark: string;
}

export const PRIMARY_PALETTES: ColorPalette[] = [
  {
    id: "orange",
    name: "Orange (Default)",
    primaryLight: "#FF6B35",
    primaryDark: "#FF6B35",
    backgroundLight: "#FFFFFF",
    backgroundDark: "#151718",
  },
  {
    id: "blue",
    name: "Ocean Blue",
    primaryLight: "#0066CC",
    primaryDark: "#4D94FF",
    backgroundLight: "#FFFFFF",
    backgroundDark: "#0A1428",
  },
  {
    id: "purple",
    name: "Purple",
    primaryLight: "#7C3AED",
    primaryDark: "#A78BFA",
    backgroundLight: "#FFFFFF",
    backgroundDark: "#1E1B4B",
  },
  {
    id: "green",
    name: "Forest Green",
    primaryLight: "#059669",
    primaryDark: "#6EE7B7",
    backgroundLight: "#FFFFFF",
    backgroundDark: "#064E3B",
  },
  {
    id: "red",
    name: "Crimson Red",
    primaryLight: "#DC2626",
    primaryDark: "#FCA5A5",
    backgroundLight: "#FFFFFF",
    backgroundDark: "#7F1D1D",
  },
  {
    id: "pink",
    name: "Flamingo Pink",
    primaryLight: "#EC4899",
    primaryDark: "#F472B6",
    backgroundLight: "#FFFFFF",
    backgroundDark: "#500724",
  },
  {
    id: "teal",
    name: "Teal",
    primaryLight: "#14B8A6",
    primaryDark: "#5EEAD4",
    backgroundLight: "#FFFFFF",
    backgroundDark: "#134E4A",
  },
  {
    id: "amber",
    name: "Amber Gold",
    primaryLight: "#D97706",
    primaryDark: "#FBBF24",
    backgroundLight: "#FFFFFF",
    backgroundDark: "#78350F",
  },
];

export const BACKGROUND_PALETTES: ColorPalette[] = [
  {
    id: "light",
    name: "Light (Default)",
    primaryLight: "#FF6B35",
    primaryDark: "#FF6B35",
    backgroundLight: "#FFFFFF",
    backgroundDark: "#151718",
  },
  {
    id: "light-gray",
    name: "Light Gray",
    primaryLight: "#FF6B35",
    primaryDark: "#FF6B35",
    backgroundLight: "#F9FAFB",
    backgroundDark: "#1F2937",
  },
  {
    id: "light-blue",
    name: "Light Blue",
    primaryLight: "#FF6B35",
    primaryDark: "#FF6B35",
    backgroundLight: "#F0F9FF",
    backgroundDark: "#0C2340",
  },
  {
    id: "light-purple",
    name: "Light Purple",
    primaryLight: "#FF6B35",
    primaryDark: "#FF6B35",
    backgroundLight: "#FAF5FF",
    backgroundDark: "#2D1B4E",
  },
  {
    id: "dark",
    name: "Dark Mode",
    primaryLight: "#FF6B35",
    primaryDark: "#FF6B35",
    backgroundLight: "#1F2937",
    backgroundDark: "#0F172A",
  },
];

export function getPaletteById(id: string, type: "primary" | "background"): ColorPalette | undefined {
  const palettes = type === "primary" ? PRIMARY_PALETTES : BACKGROUND_PALETTES;
  return palettes.find((p) => p.id === id);
}
