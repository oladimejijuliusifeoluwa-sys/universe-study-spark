import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Pressable, RefreshControl, ScrollView, View } from "react-native";

import { Avatar, Bubble, LevelBadge, LoadFailed, SectionTitle, SkeletonRows, useTabPadding } from "@/components/app/parts";
import { MaterialRow, PostCard } from "@/components/app/rows";
import { TabActionFab } from "@/components/tab-action";
import { Text } from "@/components/ui/Text";
import { firstName } from "@/lib/format";
import { useSession } from "@/lib/session";
import { store } from "@/lib/store";
import { tabAction } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";
import type { Course } from "@/lib/types";
import { useAsync } from "@/lib/useAsync";
import { cn } from "@/lib/utils";

function CourseCard({ course }: { course: Course }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${course.code} ${course.title}`}
      onPress={() => router.push({ pathname: "/course/[id]", params: { id: course.id } })}
      className="min-h-[148px] w-[148px] justify-between rounded-card bg-primary p-inset active:bg-primary-deep"
    >
      <Text className="font-display text-[28px] leading-[32px] text-primary-foreground">{course.code}</Text>
      <View className="gap-inline">
        <Text className="text-[15px] font-semibold leading-[20px] text-primary-foreground">{course.title}</Text>
        <Text className="text-[13px] font-semibold text-primary-foreground/90">
          {course.pdf_count} {course.pdf_count === 1 ? "PDF" : "PDFs"}
        </Text>
      </View>
    </Pressable>
  );
}

export default function HomeScreen() {
  const { profile } = useSession();
  const pad = useTabPadding();
  const c = useThemeColors();
  const home = useAsync(() => store.home(), `${profile.faculty}-${profile.level}-${profile.school}`);
  const data = home.data;
  const { reload } = home;

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={pad}
        refreshControl={<RefreshControl refreshing={home.loading && !!data} onRefresh={home.reload} tintColor={c.primary} />}
      >
        <View className="flex-row items-center gap-item px-margin pt-inset">
          <View className="flex-1 gap-stack">
            <Text accessibilityRole="header" className="font-display text-[34px] leading-[40px] text-foreground">
              Welcome, {firstName(profile.name)}
            </Text>
            <View className="flex-row">
              <LevelBadge school={profile.school} level={profile.level} />
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open my profile"
            onPress={() => router.push("/profile")}
            className="min-h-[52px] min-w-[52px] items-center justify-center active:opacity-70"
          >
            <Avatar name={profile.name} url={profile.avatar_url} size={52} />
          </Pressable>
        </View>

        {!data && home.loading ? <SkeletonRows count={6} /> : null}
        {!data && home.failed ? <LoadFailed what="your home page" onRetry={home.reload} /> : null}

        {data ? (
          <>
            <SectionTitle action={{ label: "All courses", onPress: () => router.push("/courses") }}>My Courses</SectionTitle>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-item px-margin">
              {data.courses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </ScrollView>

            <SectionTitle>Trending Materials</SectionTitle>
            {data.trending.length === 0 ? (
              <Text className="px-margin text-[17px] text-muted-foreground">Notes students are testing themselves on will show here.</Text>
            ) : (
              data.trending.map((mat, i) => <MaterialRow key={mat.id} material={mat} last={i === data.trending.length - 1} />)
            )}

            <SectionTitle>Leaderboard</SectionTitle>
            <View className="mx-margin rounded-card bg-card py-stack">
              {data.leaderboard.length === 0 ? (
                <Text className="p-inset text-[17px] text-muted-foreground">Take a CBT test to be the first on the board.</Text>
              ) : null}
              {data.leaderboard.map((row, i) => {
                const me = row.id === profile.id;
                return (
                  <View key={row.id} className="min-h-[56px] flex-row items-center gap-item px-inset">
                    <Bubble letter={String(i + 1)} size={32} state={i < 3 ? "chosen" : "idle"} />
                    <View className="flex-1">
                      <Text className={cn("text-[17px] leading-[22px] text-foreground", me ? "font-bold" : "font-semibold")}>
                        {me ? "You" : row.name}
                      </Text>
                      <Text className="text-[13px] text-muted-foreground">
                        {row.school} {row.level}L
                      </Text>
                    </View>
                    <Text className="font-heading text-[22px] leading-[26px] text-primary-deep" style={{ fontVariant: ["tabular-nums"] }}>
                      {row.total_score}
                    </Text>
                  </View>
                );
              })}
            </View>

            <SectionTitle action={{ label: "See all", onPress: () => router.push("/social") }}>Social Feed</SectionTitle>
            {data.feed.length === 0 ? (
              <Text className="px-margin text-[17px] text-muted-foreground">Posts from students in your school will show here.</Text>
            ) : (
              data.feed.map((post) => <PostCard key={post.id} post={post} compact />)
            )}
          </>
        ) : null}
      </ScrollView>
      <TabActionFab action={tabAction} />
    </View>
  );
}
