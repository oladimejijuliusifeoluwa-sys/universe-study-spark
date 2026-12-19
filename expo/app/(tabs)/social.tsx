import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Pressable, View } from "react-native";

import { EmptyState, SegmentedControl } from "@/components/native";
import { Icon, LoadFailed, ScreenTitle, SkeletonRows, useTabPadding } from "@/components/app/parts";
import { PostCard } from "@/components/app/rows";
import { Chip } from "@/components/app/Chip";
import { TabActionFab } from "@/components/tab-action";
import { useSession } from "@/lib/session";
import { store } from "@/lib/store";
import { tabAction } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";
import type { Course, FeedFilter, Post } from "@/lib/types";
import { useAsync } from "@/lib/useAsync";

export default function SocialScreen() {
  const { profile } = useSession();
  const pad = useTabPadding();
  const c = useThemeColors();
  const [filter, setFilter] = useState<FeedFilter>("school");
  const [courseCode, setCourseCode] = useState<string | null>(null);
  const myCourses = useAsync<Course[]>(() => store.courses(profile.faculty, profile.level), `${profile.faculty}-${profile.level}`);
  const code = courseCode ?? myCourses.data?.[0]?.code ?? null;
  const feed = useAsync(() => store.posts(filter, profile.school, code), `${filter}-${profile.school}-${code}`);
  const { reload, setData } = feed;

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  const like = (post: Post) => {
    setData((prev) =>
      prev?.map((p) => (p.id === post.id ? { ...p, liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1) } : p)),
    );
    store.toggleLike(post.id).catch(reload);
  };

  return (
    <View className="flex-1 bg-background">
      <FlatList
        data={feed.data ?? []}
        keyExtractor={(post) => post.id}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ ...pad, flexGrow: 1 }}
        renderItem={({ item }) => <PostCard post={item} onLike={() => like(item)} />}
        ItemSeparatorComponent={() => <View className="mx-margin h-hairline bg-border" />}
        ListHeaderComponent={
          <View>
            <ScreenTitle
              trailing={
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="New post"
                  onPress={() => router.push("/new-post")}
                  className="h-[48px] w-[48px] items-center justify-center rounded-full bg-primary active:bg-primary-deep"
                >
                  <Icon name="square.and.pencil" size={22} color={c.primaryForeground} />
                </Pressable>
              }
            >
              Social
            </ScreenTitle>
            <View className="gap-item px-margin pb-stack">
              <SegmentedControl
                options={[
                  { label: "My School", value: "school" },
                  { label: "All Schools", value: "all" },
                  { label: "My Course", value: "course" },
                ]}
                value={filter}
                onChange={setFilter}
              />
              {filter === "course" ? (
                <View className="flex-row flex-wrap gap-stack">
                  {(myCourses.data ?? []).map((course) => (
                    <Chip key={course.id} label={course.code} selected={course.code === code} onPress={() => setCourseCode(course.code)} />
                  ))}
                </View>
              ) : null}
            </View>
          </View>
        }
        ListEmptyComponent={
          feed.loading ? (
            <SkeletonRows />
          ) : feed.failed ? (
            <LoadFailed what="the feed" onRetry={reload} />
          ) : (
            <EmptyState
              title="No posts here yet"
              description="Ask a question or share a tip with other students."
              action={{ label: "Write a post", onPress: () => router.push("/new-post") }}
            />
          )
        }
      />
      <TabActionFab action={tabAction} />
    </View>
  );
}
