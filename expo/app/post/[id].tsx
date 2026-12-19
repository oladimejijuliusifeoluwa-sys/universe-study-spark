import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Avatar, Icon, LevelBadge, LoadFailed, SkeletonRows } from "@/components/app/parts";
import { PostCard } from "@/components/app/rows";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { ago } from "@/lib/format";
import { useSession } from "@/lib/session";
import { store } from "@/lib/store";
import { useThemeColors } from "@/lib/theme";
import { useAsync } from "@/lib/useAsync";

export default function PostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile } = useSession();
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const thread = useAsync(() => store.post(id), id);
  const { setData, reload } = thread;
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const post = thread.data?.post;

  const like = () => {
    setData((prev) =>
      prev ? { ...prev, post: { ...prev.post, liked: !prev.post.liked, likes: prev.post.likes + (prev.post.liked ? -1 : 1) } } : prev,
    );
    store.toggleLike(id).catch(reload);
  };

  const send = () => {
    const content = text.trim();
    if (!content) return;
    setBusy(true);
    setFailed(false);
    store.addComment(id, content, profile).then(
      (comment) => {
        setData((prev) =>
          prev ? { post: { ...prev.post, comment_count: prev.post.comment_count + 1 }, comments: [...prev.comments, comment] } : prev,
        );
        setText("");
        setBusy(false);
      },
      () => {
        setFailed(true);
        setBusy(false);
      },
    );
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={Platform.OS === "ios" ? 88 : 0}>
      <View className="flex-1 bg-background">
        <FlatList
          data={thread.data?.comments ?? []}
          keyExtractor={(comment) => comment.id}
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 16 }}
          ListHeaderComponent={
            post ? (
              <View>
                <PostCard post={post} onLike={like} />
                <View className="mx-margin h-hairline bg-border" />
              </View>
            ) : thread.loading ? (
              <SkeletonRows />
            ) : (
              <LoadFailed what="this post" onRetry={reload} />
            )
          }
          ListEmptyComponent={
            post ? <Text className="px-margin py-inset text-[17px] text-muted-foreground">No comments yet. Be the first to reply.</Text> : undefined
          }
          renderItem={({ item }) => (
            <View className="flex-row gap-item px-margin py-item">
              <Avatar name={item.user_name} url={item.avatar_url} size={36} />
              <View className="flex-1 gap-inline">
                <View className="flex-row flex-wrap items-center gap-stack">
                  <Text className="text-[15px] font-bold text-foreground">{item.user_name}</Text>
                  <LevelBadge school={item.school} level={item.level} />
                  <Text className="text-[13px] text-muted-foreground">{ago(item.created_at)}</Text>
                </View>
                <Text className="text-[17px] leading-[24px] text-foreground">{item.content}</Text>
              </View>
            </View>
          )}
        />
        {failed ? <Text className="px-margin pb-stack text-[15px] text-destructive">We could not send your comment. Please try again.</Text> : null}
        <View
          className="flex-row items-end gap-stack border-t-hairline border-border bg-background px-margin pt-stack"
          style={{ paddingBottom: insets.bottom + 8 }}
        >
          <Input
            value={text}
            onChangeText={setText}
            placeholder="Write a comment"
            multiline
            maxLength={400}
            className="max-h-[120px] min-h-[48px] flex-1 text-[17px]"
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send comment"
            disabled={busy || text.trim().length === 0}
            onPress={send}
            className="h-[48px] w-[48px] items-center justify-center rounded-full bg-primary active:bg-primary-deep disabled:opacity-50"
          >
            <Icon name="paperplane.fill" size={20} color={c.primaryForeground} />
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
