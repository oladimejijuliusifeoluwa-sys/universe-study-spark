import { router, Stack, useLocalSearchParams } from "expo-router";
import { FlatList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BigButton, LoadFailed, SkeletonRows } from "@/components/app/parts";
import { MaterialRow } from "@/components/app/rows";
import { Text } from "@/components/ui/Text";
import { store } from "@/lib/store";
import { useAsync } from "@/lib/useAsync";

export default function CourseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const detail = useAsync(() => store.course(id), id);
  const course = detail.data?.course;
  const materials = detail.data?.materials ?? [];

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ title: course?.code ?? "Course" }} />
      <FlatList
        data={materials}
        keyExtractor={(m) => m.id}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        renderItem={({ item, index }) => <MaterialRow material={item} showCourse={false} last={index === materials.length - 1} />}
        ListHeaderComponent={
          course ? (
            <View className="gap-stack px-margin pb-inset pt-inset">
              <Text accessibilityRole="header" className="font-display text-[34px] leading-[40px] text-foreground">
                {course.title}
              </Text>
              <Text className="text-[17px] text-muted-foreground">
                {course.faculty} · {course.level} Level
              </Text>
              <View className="mt-stack flex-row gap-group">
                <View>
                  <Text className="font-heading text-[28px] leading-[34px] text-primary-deep">{course.pdf_count}</Text>
                  <Text className="text-[13px] text-muted-foreground">{course.pdf_count === 1 ? "PDF" : "PDFs"}</Text>
                </View>
                <View>
                  <Text className="font-heading text-[28px] leading-[34px] text-primary-deep">
                    {course.avg_score === null ? "–" : `${Math.round(course.avg_score)}%`}
                  </Text>
                  <Text className="text-[13px] text-muted-foreground">Average CBT score</Text>
                </View>
              </View>
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          detail.loading ? (
            <SkeletonRows />
          ) : detail.failed ? (
            <LoadFailed what="this course" onRetry={detail.reload} />
          ) : (
            <View className="gap-item px-margin py-inset">
              <Text className="text-[17px] text-muted-foreground">No PDFs for this course yet. Be the first to share your note.</Text>
              <BigButton label="Upload PDF" onPress={() => router.push({ pathname: "/upload", params: { course: id } })} />
            </View>
          )
        }
      />
    </View>
  );
}
