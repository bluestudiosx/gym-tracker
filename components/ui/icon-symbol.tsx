// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolWeight, SymbolViewProps } from "expo-symbols";
import { ComponentProps } from "react";
import { OpaqueColorValue, type StyleProp, type TextStyle } from "react-native";

type IconMapping = Record<SymbolViewProps["name"], ComponentProps<typeof MaterialIcons>["name"]>;
type IconSymbolName = keyof typeof MAPPING;

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  // Navigation
  "house.fill": "home",
  "list.bullet": "list",
  "plus.circle.fill": "add-circle",
  "medal.fill": "emoji-events",
  "photo.fill": "photo-library",
  // Actions
  "plus": "add",
  "minus": "remove",
  "pencil": "edit",
  "trash": "delete",
  "trash.fill": "delete",
  "checkmark": "check",
  "checkmark.circle.fill": "check-circle",
  "xmark": "close",
  "xmark.circle.fill": "cancel",
  "chevron.right": "chevron-right",
  "chevron.left": "chevron-left",
  "chevron.down": "expand-more",
  "chevron.up": "expand-less",
  "arrow.left": "arrow-back",
  "arrow.right": "arrow-forward",
  // Content
  "camera.fill": "camera-alt",
  "photo.on.rectangle": "add-photo-alternate",
  "note.text": "notes",
  "clock.fill": "access-time",
  "flame.fill": "local-fire-department",
  "dumbbell.fill": "fitness-center",
  "figure.walk": "directions-walk",
  "figure.run": "directions-run",
  "chart.bar.fill": "bar-chart",
  "chart.line.uptrend.xyaxis": "show-chart",
  "star.fill": "star",
  "trophy.fill": "emoji-events",
  "bolt.fill": "bolt",
  "heart.fill": "favorite",
  "paperplane.fill": "send",
  "share": "share",
  "ellipsis": "more-horiz",
  "ellipsis.circle": "more-horiz",
  "gear": "settings",
  "line.horizontal.3": "menu",
  "info.circle": "info",
  "calendar": "calendar-today",
  "stopwatch.fill": "timer",
  "scalemass.fill": "scale",
  "repeat": "repeat",
  "globe": "public",
  "person.3.fill": "groups",
  "crown.fill": "emoji-events",
  // Swimming & Cycling
  "figure.pool.swim": "pool",
  "bicycle": "pedal-bike",
  "drop.fill": "water-drop",
  "bed.double.fill": "hotel",
  "moon.fill": "nightlight",
  // Notifications & Reports
  "bell.fill": "notifications",
  "doc.text.fill": "description",
  "square.and.arrow.up": "upload",
  "arrow.down.doc": "download",
  // Social
  "person.2.fill": "people",
  "hand.thumbsup.fill": "thumb-up",
  "flag.fill": "flag",
  // Education
  "book.fill": "menu-book",
  // Misc
  "questionmark.circle": "help-outline",
  "exclamationmark.triangle": "warning",
  "wifi.slash": "wifi-off",
  "sparkles": "auto-awesome",
  "chevron.left.forwardslash.chevron.right": "code",
} as unknown as IconMapping;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}
