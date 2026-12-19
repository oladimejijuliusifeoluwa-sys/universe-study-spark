import { useState } from "react";
import { ActivityIndicator, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { success } from "@/lib/haptics";
import { aiFailureMessage, store } from "@/lib/store";
import { useThemeColors } from "@/lib/theme";
import type { Explanation } from "@/lib/types";

import { BigButton, Bubble } from "./parts";

export function AiWaiting({ label = "AI is reading your PDF..." }: { label?: string }) {
  const c = useThemeColors();
  return (
    <View className="gap-inset py-inset" accessibilityLabel={label}>
      <View className="flex-row items-center gap-item">
        <ActivityIndicator color={c.primary} />
        <Text className="flex-1 text-[17px] font-semibold text-foreground">{label}</Text>
      </View>
      <View className="gap-stack">
        <View className="h-[14px] w-full rounded-full bg-muted" />
        <View className="h-[14px] w-11/12 rounded-full bg-muted" />
        <View className="h-[14px] w-4/5 rounded-full bg-muted" />
        <View className="h-[14px] w-2/3 rounded-full bg-muted" />
      </View>
    </View>
  );
}

function Heading({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" className="pb-stack pt-group font-heading text-[22px] leading-[28px] text-foreground">
      {children}
    </Text>
  );
}

export function ExplainTab({
  materialId,
  initial,
  onExplained,
}: {
  materialId: string;
  initial: Explanation | null;
  onExplained: (e: Explanation) => void;
}) {
  const [explanation, setExplanation] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);

  const run = () => {
    setBusy(true);
    setFailed(null);
    store.explain(materialId).then(
      (e) => {
        success();
        setExplanation(e);
        onExplained(e);
        setBusy(false);
      },
      (error) => {
        setFailed(aiFailureMessage(error, "We could not explain this PDF just now. Please try again."));
        setBusy(false);
      },
    );
  };

  if (busy) return <AiWaiting />;

  if (!explanation) {
    return (
      <View className="gap-item py-inset">
        <Text className="text-[17px] leading-[24px] text-muted-foreground">
          Get a simple summary, 5 key points for your exam, the hard words explained, and a Pidgin version. It only uses what is
          in this PDF.
        </Text>
        {failed ? (
          <Text className="text-[17px] leading-[24px] text-destructive">{failed}</Text>
        ) : null}
        <BigButton label={failed ? "Try again" : "Explain This PDF"} onPress={run} />
      </View>
    );
  }

  return (
    <View className="pb-inset">
      <Heading>Simple Summary</Heading>
      <Text className="text-[17px] leading-[26px] text-foreground">{explanation.summary}</Text>

      <Heading>5 Key Points for Exam</Heading>
      <View className="gap-item">
        {explanation.key_points.map((point, i) => (
          <View key={i} className="flex-row gap-item">
            <Bubble letter={String(i + 1)} size={28} state="chosen" />
            <Text className="flex-1 text-[17px] leading-[24px] text-foreground">{point}</Text>
          </View>
        ))}
      </View>

      <Heading>Difficult Terms Explained</Heading>
      <View className="gap-inset">
        {explanation.terms.map((t, i) => (
          <View key={i} className="gap-inline">
            <Text className="text-[17px] font-bold text-primary-deep">{t.term}</Text>
            <Text className="text-[17px] leading-[24px] text-foreground">{t.meaning}</Text>
            <Text className="text-[15px] leading-[22px] text-muted-foreground">Example: {t.example}</Text>
          </View>
        ))}
      </View>

      <Heading>Pidgin Version</Heading>
      <View className="gap-stack rounded-card bg-accent p-inset">
        {explanation.pidgin.map((line, i) => (
          <Text key={i} className="text-[17px] font-semibold leading-[24px] text-accent-foreground">
            {line}
          </Text>
        ))}
      </View>
    </View>
  );
}
