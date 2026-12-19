import { ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PrivacyContent } from "@/components/app/Privacy";

export default function PrivacyScreen() {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      className="bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: insets.bottom + 32 }}
    >
      <PrivacyContent />
    </ScrollView>
  );
}
