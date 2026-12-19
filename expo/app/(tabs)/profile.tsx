import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { ScrollView, View } from "react-native";

import { Avatar, BigButton, LevelBadge, LoadFailed, SectionTitle, SkeletonRows, useTabPadding } from "@/components/app/parts";
import { MaterialRow } from "@/components/app/rows";
import { TabActionFab } from "@/components/tab-action";
import { Text } from "@/components/ui/Text";
import { ago } from "@/lib/format";
import { useSession } from "@/lib/session";
import { store } from "@/lib/store";
import { tabAction } from "@/lib/tabs";
import { PASS_PERCENT } from "@/lib/types";
import { useAsync } from "@/lib/useAsync";
import { cn } from "@/lib/utils";

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View className="flex-1 items-center gap-inline">
      <Text className="font-display text-[28px] leading-[34px] text-primary-deep" style={{ fontVariant: ["tabular-nums"] }}>
        {value}
      </Text>
      <Text className="text-center text-[13px] text-muted-foreground">{label}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const { profile } = useSession();
  const pad = useTabPadding();
  const info = useAsync(() => store.profile(profile), profile.id);
  const { reload } = info;
  const data = info.data;

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={pad}>
        <View className="items-center gap-item px-margin pt-group">
          <Avatar name={profile.name} url={profile.avatar_url} size={96} />
          <Text accessibilityRole="header" className="text-center font-display text-[28px] leading-[34px] text-foreground">
            {profile.name}
          </Text>
          <LevelBadge school={profile.school} level={profile.level} />
          <Text className="text-[17px] text-muted-foreground">Faculty of {profile.faculty}</Text>
        </View>

        <View className="mx-margin mt-group flex-row rounded-card bg-card py-inset">
          <Stat value={String(data?.profile.total_score ?? profile.total_score)} label="Total CBT score" />
          <Stat value={data ? String(data.uploads_count) : "–"} label="PDFs uploaded" />
          <Stat value={data?.rank_in_school ? `#${data.rank_in_school}` : "–"} label={`Rank in ${profile.school}`} />
        </View>

        <View className="px-margin pt-inset">
          <BigButton label="Edit Profile" variant="quiet" onPress={() => router.push("/edit-profile")} />
        </View>

        {!data && info.loading ? <SkeletonRows /> : null}
        {!data && info.failed ? <LoadFailed what="your profile" onRetry={reload} /> : null}

        {data ? (
          <>
            <SectionTitle>My Uploads</SectionTitle>
            {data.uploads.length === 0 ? (
              <View className="gap-item px-margin">
                <Text className="text-[17px] text-muted-foreground">Notes you upload will show here.</Text>
                <BigButton label="Upload PDF" onPress={() => router.push("/upload")} />
              </View>
            ) : (
              data.uploads.map((mat, i) => <MaterialRow key={mat.id} material={mat} last={i === data.uploads.length - 1} />)
            )}

            <SectionTitle>My CBT History</SectionTitle>
            {data.attempts.length === 0 ? (
              <Text className="px-margin text-[17px] text-muted-foreground">Your test scores will show here after your first CBT test.</Text>
            ) : (
              data.attempts.map((a, i) => {
                const passed = (a.score / a.total) * 100 >= PASS_PERCENT;
                return (
                  <View key={a.id} className="flex-row items-center gap-item px-margin">
                    <View
                      className={cn(
                        "min-h-[64px] flex-1 flex-row items-center gap-item border-border py-item",
                        i !== data.attempts.length - 1 && "border-b-hairline",
                      )}
                    >
                      <View className="flex-1 gap-inline">
                        <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{a.material_title}</Text>
                        <Text className="text-[15px] text-muted-foreground">
                          {a.course_code} · {ago(a.created_at)}
                        </Text>
                      </View>
                      <View className="items-end">
                        <Text
                          className={cn("font-heading text-[22px] leading-[26px]", passed ? "text-primary-deep" : "text-destructive")}
                          style={{ fontVariant: ["tabular-nums"] }}
                        >
                          {a.score}/{a.total}
                        </Text>
                        <Text className="text-[13px] text-muted-foreground">{passed ? "Pass" : "Fail"}</Text>
                      </View>
                    </View>
                  </View>
                );
              })
            )}
          </>
        ) : null}
      </ScrollView>
      <TabActionFab action={tabAction} />
    </View>
  );
}
