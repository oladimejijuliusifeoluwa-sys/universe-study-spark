import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { initials } from "@/lib/format";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import type { Level, OptionKey } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Padding a tab screen's scroll content needs at the top and bottom on each platform. */
export function useTabPadding(): { paddingTop: number; paddingBottom: number } {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  return {
    paddingTop: Platform.OS === "ios" ? 0 : insets.top,
    paddingBottom: Platform.OS === "web" ? clearance : Platform.OS === "android" ? 96 : 0,
  };
}

export function ScreenTitle({ children, trailing }: { children: string; trailing?: ReactNode }) {
  return (
    <View className="flex-row items-center px-margin pb-item pt-inset">
      <Text accessibilityRole="header" className="flex-1 font-display text-[34px] leading-[42px] text-foreground">
        {children}
      </Text>
      {trailing}
    </View>
  );
}

export function SectionTitle({ children, action }: { children: string; action?: { label: string; onPress: () => void } }) {
  return (
    <View className="flex-row items-center px-margin pb-item pt-group">
      <Text accessibilityRole="header" className="flex-1 font-heading text-[22px] leading-[28px] text-foreground">
        {children}
      </Text>
      {action ? (
        <Pressable
          accessibilityRole="button"
          onPress={action.onPress}
          className="min-h-[44px] justify-center pl-inset active:opacity-60"
        >
          <Text className="text-[15px] font-semibold text-primary-deep">{action.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Avatar({ name, url, size = 44 }: { name: string; url?: string | null; size?: number }) {
  if (url) {
    return (
      <Image
        source={{ uri: url }}
        style={{ width: size, height: size, borderRadius: size / 2 }}
        contentFit="cover"
        transition={200}
        accessibilityLabel={name}
      />
    );
  }
  return (
    <View
      style={{ width: size, height: size, borderRadius: size / 2 }}
      className="items-center justify-center bg-primary"
      accessibilityLabel={name}
    >
      <Text style={{ fontSize: size * 0.38 }} className="font-heading text-primary-foreground">
        {initials(name)}
      </Text>
    </View>
  );
}

/** The yellow badge: school and level, as on an ID card. */
export function LevelBadge({ school, level }: { school: string; level: Level }) {
  return (
    <View className="rounded-full bg-accent px-stack py-[2px]">
      <Text className="text-[13px] font-semibold text-accent-foreground">
        {school} {level}L
      </Text>
    </View>
  );
}

export function CourseTag({ code }: { code: string }) {
  return (
    <View className="self-start rounded-full bg-secondary px-stack py-[2px]">
      <Text className="text-[13px] font-semibold text-primary-deep">{code}</Text>
    </View>
  );
}

type BubbleState = "idle" | "chosen" | "right" | "wrong";

/** One answer-sheet bubble, shaded when chosen. */
export function Bubble({ letter, state = "idle", size = 40 }: { letter: OptionKey | string; state?: BubbleState; size?: number }) {
  return (
    <View
      style={{ width: size, height: size, borderRadius: size / 2, borderWidth: state === "idle" ? 2 : 0 }}
      className={cn(
        "items-center justify-center",
        state === "idle" && "border-primary bg-background",
        state === "chosen" && "bg-primary",
        state === "right" && "bg-primary",
        state === "wrong" && "bg-destructive",
      )}
    >
      <Text
        style={{ fontSize: size * 0.42 }}
        className={cn("font-heading", state === "idle" ? "text-primary-deep" : "text-primary-foreground")}
      >
        {letter}
      </Text>
    </View>
  );
}

export function Icon({ name, size = 20, color }: { name: Parameters<typeof symbolProps>[0]; size?: number; color?: string }) {
  const c = useThemeColors();
  return <SymbolView {...symbolProps(name)} size={size} tintColor={color ?? c.mutedForeground} />;
}

export function SkeletonRows({ count = 4 }: { count?: number }) {
  return (
    <View className="gap-item px-margin pt-inset" accessibilityLabel="Loading">
      {Array.from({ length: count }, (_, i) => (
        <View key={i} className="flex-row items-center gap-item">
          <View className="h-[44px] w-[44px] rounded-control bg-muted" />
          <View className="flex-1 gap-stack">
            <View className="h-[14px] w-3/4 rounded-full bg-muted" />
            <View className="h-[12px] w-1/2 rounded-full bg-muted" />
          </View>
        </View>
      ))}
    </View>
  );
}

export function LoadFailed({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <View className="items-center gap-item px-margin py-pause">
      <Text className="text-center text-[17px] text-foreground">We could not load {what}. Check your network and try again.</Text>
      <Button variant="tinted" onPress={onRetry}>
        Retry
      </Button>
    </View>
  );
}

/** A big full-width action, at least 52pt tall. */
export function BigButton({
  label,
  onPress,
  disabled,
  variant = "primary",
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: "primary" | "quiet";
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      className={cn(
        "min-h-[56px] items-center justify-center rounded-control px-inset",
        variant === "primary" ? "bg-primary active:bg-primary-deep" : "bg-secondary active:bg-border",
        disabled && "opacity-50",
      )}
    >
      <Text className={cn("text-[17px] font-bold", variant === "primary" ? "text-primary-foreground" : "text-primary-deep")}>
        {label}
      </Text>
    </Pressable>
  );
}
