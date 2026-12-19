import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ProfileForm } from "@/components/app/ProfileForm";
import { useSession } from "@/lib/session";

export default function EditProfileScreen() {
  const { profile, saveProfile } = useSession();
  const insets = useSafeAreaInsets();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
              () => router.back(),
              () => {
                setError("We could not save your profile. Please try again.");
                setBusy(false);
              },
            );
          }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
