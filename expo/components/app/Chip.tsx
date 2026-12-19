import { Pressable } from "react-native";

import { Text } from "@/components/ui/Text";
import { tick } from "@/lib/haptics";
import { cn } from "@/lib/utils";

export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={() => {
        tick();
        onPress();
      }}
      className={cn(
        "min-h-[44px] items-center justify-center rounded-full px-inset",
        selected ? "bg-primary active:bg-primary-deep" : "bg-secondary active:bg-border",
      )}
    >
      <Text className={cn("text-[15px] font-semibold", selected ? "text-primary-foreground" : "text-foreground")}>{label}</Text>
    </Pressable>
  );
}
