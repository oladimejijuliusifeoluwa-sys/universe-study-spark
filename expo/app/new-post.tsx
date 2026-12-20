import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip } from "@/components/app/Chip";
import { BigButton } from "@/components/app/parts";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useSession } from "@/lib/session";
import { store } from "@/lib/store";
import { useAsync } from "@/lib/useAsync";

export default function NewPostScreen() {
  const { profile } = useSession();
  const insets = useSafeAreaInsets();
  const [content, setContent] = useState("");
  const [course, setCourse] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const courses = useAsync(() => store.courses(profile.faculty, profile.level), `${profile.faculty}-${profile.level}`);

  const send = () => {
    setBusy(true);
    setFailed(false);
    store.createPost(content.trim(), course).then(
      () => (router.canGoBack() ? router.back() : router.replace("/social")),
      () => {
        setFailed(true);
        setBusy(false);
      },
    );
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="bg-background"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: insets.bottom + 32 }}
      >
        <Input
          autoFocus
          multiline
          value={content}
          onChangeText={setContent}
          placeholder="Ask a question or share a tip. e.g. Who understands PHY 101 in OAU?"
          maxLength={500}
          textAlignVertical="top"
          className="min-h-[140px] text-[17px] leading-[24px]"
        />
        <Text className="pb-stack pt-inset text-[17px] font-bold text-foreground">Tag a course (optional)</Text>
        <View className="flex-row flex-wrap gap-stack">
          {(courses.data ?? []).map((c) => (
            <Chip key={c.id} label={c.code} selected={course === c.id} onPress={() => setCourse(course === c.id ? null : c.id)} />
          ))}
        </View>
        {failed ? <Text className="pt-inset text-[17px] text-destructive">We could not send your post. Please try again.</Text> : null}
        <View className="pt-group">
          <BigButton label={busy ? "Posting..." : "Post"} disabled={busy || content.trim().length === 0} onPress={send} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
