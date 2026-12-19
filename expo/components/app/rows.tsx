import { router } from "expo-router";
import { Pressable, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { ago } from "@/lib/format";
import { tick } from "@/lib/haptics";
import { useThemeColors } from "@/lib/theme";
import type { Course, Material, Post } from "@/lib/types";
import { cn } from "@/lib/utils";

import { Avatar, CourseTag, Icon, LevelBadge } from "./parts";

export function CourseRow({ course, last }: { course: Course; last?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${course.code} ${course.title}`}
      onPress={() => router.push({ pathname: "/course/[id]", params: { id: course.id } })}
      className="flex-row items-center gap-item px-margin active:bg-card"
    >
      <View className="h-[56px] w-[72px] items-center justify-center rounded-control bg-primary">
        <Text className="font-heading text-[15px] leading-[18px] text-primary-foreground">{course.code.split(" ")[0]}</Text>
        <Text className="font-heading text-[15px] leading-[18px] text-primary-foreground">{course.code.split(" ")[1]}</Text>
      </View>
      <View className={cn("min-h-[80px] flex-1 flex-row items-center gap-item border-border py-item", !last && "border-b-hairline")}>
        <View className="flex-1 gap-inline">
          <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{course.title}</Text>
          <Text className="text-[15px] text-muted-foreground">
            {course.pdf_count} {course.pdf_count === 1 ? "PDF" : "PDFs"}
          </Text>
        </View>
        <View className="items-end">
          <Text className="font-heading text-[22px] leading-[26px] text-primary-deep">
            {course.avg_score === null ? "–" : `${Math.round(course.avg_score)}%`}
          </Text>
          <Text className="text-[13px] text-muted-foreground">avg CBT</Text>
        </View>
      </View>
    </Pressable>
  );
}

export function MaterialRow({ material, last, showCourse = true }: { material: Material; last?: boolean; showCourse?: boolean }) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={material.title}
      onPress={() => router.push({ pathname: "/material/[id]", params: { id: material.id } })}
      className="flex-row items-center gap-item px-margin active:bg-card"
    >
      <View className="h-[52px] w-[44px] items-center justify-center rounded-[10px] bg-secondary">
        <Icon name="doc.text.fill" size={24} color={c.primary} />
      </View>
      <View className={cn("min-h-[72px] flex-1 flex-row items-center gap-item border-border py-item", !last && "border-b-hairline")}>
        <View className="flex-1 gap-inline">
          <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{material.title}</Text>
          <Text className="text-[15px] text-muted-foreground" numberOfLines={1}>
            {showCourse ? `${material.course_code} · ` : ""}
            {material.uploader_name}, {material.school}
          </Text>
        </View>
        <Icon name="chevron.right" size={16} />
      </View>
    </Pressable>
  );
}

export function PostCard({
  post,
  onLike,
  compact,
}: {
  post: Post;
  onLike?: () => void;
  compact?: boolean;
}) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Post by ${post.user_name}. Open comments`}
      onPress={() => router.push({ pathname: "/post/[id]", params: { id: post.id } })}
      className="gap-item px-margin py-inset active:bg-card"
    >
      <View className="flex-row items-center gap-item">
        <Avatar name={post.user_name} url={post.avatar_url} size={40} />
        <View className="flex-1 gap-inline">
          <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{post.user_name}</Text>
          <View className="flex-row items-center gap-stack">
            <LevelBadge school={post.school} level={post.level} />
            <Text className="text-[13px] text-muted-foreground">{ago(post.created_at)}</Text>
          </View>
        </View>
      </View>
      <Text className="text-[17px] leading-[24px] text-foreground" numberOfLines={compact ? 3 : undefined}>
        {post.content}
      </Text>
      {post.course_code ? <CourseTag code={post.course_code} /> : null}
      <View className="flex-row items-center gap-inset">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={post.liked ? "Unlike" : "Like"}
          accessibilityState={{ selected: post.liked }}
          disabled={!onLike}
          onPress={() => {
            tick();
            onLike?.();
          }}
          className="min-h-[44px] min-w-[44px] flex-row items-center gap-inline active:opacity-60"
        >
          <Icon name={post.liked ? "heart.fill" : "heart"} size={22} color={post.liked ? c.destructive : c.mutedForeground} />
          <Text className="text-[15px] font-semibold text-muted-foreground">{post.likes}</Text>
        </Pressable>
        <View className="min-h-[44px] flex-row items-center gap-inline">
          <Icon name="bubble" size={20} />
          <Text className="text-[15px] font-semibold text-muted-foreground">{post.comment_count}</Text>
        </View>
      </View>
    </Pressable>
  );
}
