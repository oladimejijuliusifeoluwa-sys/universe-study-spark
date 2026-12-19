import * as WebBrowser from "expo-web-browser";
import { Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CbtTest } from "@/components/app/CbtTest";
import { ExplainTab } from "@/components/app/ExplainTab";
import { BigButton, CourseTag, LoadFailed, SkeletonRows } from "@/components/app/parts";
import { SegmentedControl } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { ago } from "@/lib/format";
import { store } from "@/lib/store";
import { useAsync } from "@/lib/useAsync";

type Tab = "read" | "explain" | "cbt";

export default function MaterialScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>("read");
  const detail = useAsync(() => store.material(id), id);
  const mat = detail.data;

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ title: mat?.course_code ?? "Note" }} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        keyboardShouldPersistTaps="handled"
      >
        {!mat && detail.loading ? <SkeletonRows /> : null}
        {!mat && detail.failed ? <LoadFailed what="this note" onRetry={detail.reload} /> : null}
        {mat ? (
          <View className="px-margin pt-inset">
            <Text accessibilityRole="header" className="font-display text-[28px] leading-[34px] text-foreground">
              {mat.title}
            </Text>
            <View className="pb-inset pt-item">
              <SegmentedControl
                options={[
                  { label: "Read", value: "read" },
                  { label: "AI Explain", value: "explain" },
                  { label: "CBT Test", value: "cbt" },
                ]}
                value={tab}
                onChange={setTab}
              />
            </View>

            {/* Each tab stays mounted, so a running test or a finished explanation is still there after switching. */}
            <View style={{ display: tab === "read" ? "flex" : "none" }} className="gap-inset">
              <View className="gap-stack rounded-card bg-card p-inset">
                <CourseTag code={mat.course_code} />
                <Text className="text-[17px] font-semibold text-foreground">{mat.course_title}</Text>
                <Text className="text-[15px] text-muted-foreground">
                  Uploaded by {mat.uploader_name}, {mat.school} · {ago(mat.created_at)}
                </Text>
              </View>
              {mat.pdf_url ? (
                <BigButton
                  label="Open PDF"
                  onPress={() => {
                    if (mat.pdf_url) void WebBrowser.openBrowserAsync(mat.pdf_url);
                  }}
                />
              ) : null}
              {mat.text.trim() ? (
                <Text selectable className="text-[17px] leading-[28px] text-foreground">
                  {mat.text}
                </Text>
              ) : (
                <Text className="text-[17px] text-muted-foreground">
                  We could not read any text in this PDF. It may be a scanned picture. Open the PDF to read it.
                </Text>
              )}
            </View>
            <View style={{ display: tab === "explain" ? "flex" : "none" }}>
              <ExplainTab materialId={mat.id} initial={mat.explanation} onExplained={() => undefined} />
            </View>
            <View style={{ display: tab === "cbt" ? "flex" : "none" }}>
              <CbtTest materialId={mat.id} />
            </View>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
