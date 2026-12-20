import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BigButton } from "@/components/app/parts";
import { ProfileForm } from "@/components/app/ProfileForm";
import { Text } from "@/components/ui/Text";
import { useSession } from "@/lib/session";

export default function EditProfileScreen() {
  const { profile, saveProfile, signOut, deleteAccount, email } = useSession();
  const insets = useSafeAreaInsets();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(false);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="bg-background"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 32 }}
      >
        <ProfileForm
          initial={profile}
          submitLabel="Save"
          busy={busy}
          error={error}
          onSubmit={(fields) => {
            setBusy(true);
            setError(null);
            saveProfile(fields).then(
              () => (router.canGoBack() ? router.back() : router.replace("/profile")),
              () => {
                setError("We could not save your profile. Please try again.");
                setBusy(false);
              },
            );
          }}
        />

        <View className="gap-stack pt-pause">
          {email ? <Text className="text-[15px] text-muted-foreground">Signed in as {email}</Text> : null}
          <BigButton label="Log out" variant="quiet" onPress={() => void signOut()} />
          <Pressable accessibilityRole="button" onPress={() => router.push("/privacy")} className="min-h-[48px] justify-center active:opacity-60">
            <Text className="text-[17px] font-semibold text-primary-deep">Privacy policy</Text>
          </Pressable>
          {confirming ? (
            <View className="gap-item rounded-card bg-card p-inset">
              <Text className="text-[17px] leading-[24px] text-foreground">
                This deletes your profile, uploads, scores, posts and comments for good. It cannot be undone.
              </Text>
              {deleteFailed ? <Text className="text-[17px] text-destructive">We could not delete your account. Please try again.</Text> : null}
              <Pressable
                accessibilityRole="button"
                disabled={deleting}
                onPress={() => {
                  setDeleting(true);
                  setDeleteFailed(false);
                  deleteAccount().catch(() => {
                    setDeleteFailed(true);
                    setDeleting(false);
                  });
                }}
                className="min-h-[52px] items-center justify-center rounded-control bg-destructive active:opacity-80 disabled:opacity-50"
              >
                <Text className="text-[17px] font-bold text-destructive-foreground">{deleting ? "Deleting..." : "Yes, delete my account"}</Text>
              </Pressable>
              <BigButton label="Cancel" variant="quiet" disabled={deleting} onPress={() => setConfirming(false)} />
            </View>
          ) : (
            <Pressable accessibilityRole="button" onPress={() => setConfirming(true)} className="min-h-[48px] justify-center active:opacity-60">
              <Text className="text-[17px] font-semibold text-destructive">Delete account</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
