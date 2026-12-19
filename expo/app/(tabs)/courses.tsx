import { useState } from "react";
import { FlatList, View } from "react-native";

import { Chip } from "@/components/app/Chip";
import { LoadFailed, ScreenTitle, SkeletonRows, useTabPadding } from "@/components/app/parts";
import { CourseRow } from "@/components/app/rows";
import { TabActionFab } from "@/components/tab-action";
import { Text } from "@/components/ui/Text";
import { useSession } from "@/lib/session";
import { store } from "@/lib/store";
import { tabAction } from "@/lib/tabs";
import { FACULTIES, type Faculty, type Level, LEVELS } from "@/lib/types";
import { useAsync } from "@/lib/useAsync";

export default function CoursesScreen() {
  const { profile } = useSession();
  const pad = useTabPadding();
  const [faculty, setFaculty] = useState<Faculty>(profile.faculty);
  const [level, setLevel] = useState<Level>(profile.level);
  const list = useAsync(() => store.courses(faculty, level), `${faculty}-${level}`);

  return (
    <View className="flex-1 bg-background">
      <FlatList
        data={list.loading || list.failed ? [] : (list.data ?? [])}
        keyExtractor={(course) => course.id}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={pad}
        renderItem={({ item, index }) => <CourseRow course={item} last={index === (list.data?.length ?? 0) - 1} />}
        ListHeaderComponent={
          <View>
            <ScreenTitle>Courses</ScreenTitle>
            <View className="gap-item px-margin pb-inset">
              <View className="flex-row flex-wrap gap-stack">
                {FACULTIES.map((f) => (
                  <Chip key={f} label={f} selected={f === faculty} onPress={() => setFaculty(f)} />
                ))}
              </View>
              <View className="flex-row gap-stack">
                {LEVELS.map((l) => (
                  <Chip key={l} label={`${l} Level`} selected={l === level} onPress={() => setLevel(l)} />
                ))}
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          list.loading ? (
            <SkeletonRows />
          ) : list.failed ? (
            <LoadFailed what="the courses" onRetry={list.reload} />
          ) : (
            <Text className="px-margin py-group text-[17px] text-muted-foreground">
              No {level} Level courses in {faculty} yet.
            </Text>
          )
        }
      />
      <TabActionFab action={tabAction} />
    </View>
  );
}
