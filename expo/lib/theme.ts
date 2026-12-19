import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// UniVerse idea: the CBT answer sheet. Green shades in, yellow marks a badge, things move by "shading".
// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#ffffff",
    foreground: "#0c1f14",
    card: "#f1f8f3",
    cardForeground: "#0c1f14",
    primary: "#16a34a",
    primaryForeground: "#ffffff",
    primaryDeep: "#15803d",
    accent: "#facc15",
    accentForeground: "#422006",
    secondary: "#e8f2eb",
    secondaryForeground: "#0c1f14",
    muted: "#e8f2eb",
    mutedForeground: "#4e6256",
    destructive: "#c81e1e",
    destructiveForeground: "#ffffff",
    border: "#dce8e0",
    input: "#eef5f0",
  },
  dark: {
    background: "#ffffff",
    foreground: "#0c1f14",
    card: "#f1f8f3",
    cardForeground: "#0c1f14",
    primary: "#16a34a",
    primaryForeground: "#ffffff",
    primaryDeep: "#15803d",
    accent: "#facc15",
    accentForeground: "#422006",
    secondary: "#e8f2eb",
    secondaryForeground: "#0c1f14",
    muted: "#e8f2eb",
    mutedForeground: "#4e6256",
    destructive: "#c81e1e",
    destructiveForeground: "#ffffff",
    border: "#dce8e0",
    input: "#eef5f0",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
