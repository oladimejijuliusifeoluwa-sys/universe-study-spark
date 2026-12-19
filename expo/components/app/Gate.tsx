import { type ReactNode, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { useAccount } from "@/lib/session";
import { useThemeColors } from "@/lib/theme";

import { AuthScreen } from "./AuthScreen";
import { BigButton, LoadFailed } from "./parts";
import { PrivacyContent } from "./Privacy";
import { ProfileForm } from "./ProfileForm";

function Setup() {
  const { saveProfile, signOut, email } = useAccount();
  const insets = useSafeAreaInsets();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="bg-background"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: insets.top + 32, paddingBottom: insets.bottom + 32 }}
      >
        <Text accessibilityRole="header" className="font-display text-[34px] leading-[40px] text-foreground">
          Tell us about you
        </Text>
        <Text className="pt-stack text-[17px] leading-[24px] text-muted-foreground">
          We use this to show your courses and students in your school.
        </Text>
        <ProfileForm
          initial={{}}
          submitLabel="Continue"
          busy={busy}
          error={error}
          onSubmit={(fields) => {
            setBusy(true);
            setError(null);
            saveProfile(fields).catch(() => {
              setError("We could not save your details. Check your network and try again.");
              setBusy(false);
            });
          }}
        />
        <Pressable accessibilityRole="button" onPress={() => void signOut()} className="mt-inset min-h-[48px] items-center justify-center active:opacity-60">
          <Text className="text-[15px] text-muted-foreground">Log out{email ? ` of ${email}` : ""}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** Shows sign-in, then the school/faculty/level step, and only then the app. */
export function Gate({ children }: { children: ReactNode }) {
  const account = useAccount();
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const [privacy, setPrivacy] = useState(false);

  if (account.status === "ready") return <>{children}</>;
  if (account.status === "loading") {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color={c.primary} accessibilityLabel="Loading" />
      </View>
    );
  }
  if (account.status === "failed") {
    return (
      <View className="flex-1 justify-center bg-background">
        <LoadFailed what="your account" onRetry={account.refresh} />
        <Pressable accessibilityRole="button" onPress={() => void account.signOut()} className="min-h-[48px] items-center justify-center active:opacity-60">
          <Text className="text-[15px] text-muted-foreground">Log out</Text>
        </Pressable>
      </View>
    );
  }
  if (account.status === "setup") return <Setup />;
  if (privacy) {
    return (
      <ScrollView
        className="bg-background"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: insets.top + 32, paddingBottom: insets.bottom + 32, gap: 32 }}
      >
        <Text accessibilityRole="header" className="font-display text-[34px] leading-[40px] text-foreground">
          Privacy policy
        </Text>
        <PrivacyContent />
        <BigButton label="Back" variant="quiet" onPress={() => setPrivacy(false)} />
      </ScrollView>
    );
  }
  return <AuthScreen onPrivacy={() => setPrivacy(true)} />;
}
