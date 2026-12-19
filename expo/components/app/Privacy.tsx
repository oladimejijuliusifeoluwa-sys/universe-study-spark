import { View } from "react-native";

import { Text } from "@/components/ui/Text";

const sections: { title: string; body: string }[] = [
  { title: "What we keep", body: "Your email, your name, school, faculty and level, the PDFs you upload, your CBT scores, and your posts, likes and comments." },
  { title: "What other students see", body: "Your name, school, level, total CBT score, the notes you upload and what you post. Your email and your individual test results stay private." },
  { title: "How AI is used", body: "When you ask for an explanation or a test, the text of that PDF is sent to an AI service to write it. Do not upload notes that contain private information." },
  { title: "Deleting your data", body: "You can delete your account at any time from Edit profile. This removes your profile, uploads, scores, posts and comments." },
];

export function PrivacyContent() {
  return (
    <View className="gap-inset">
      {sections.map((s) => (
        <View key={s.title} className="gap-inline">
          <Text accessibilityRole="header" className="font-heading text-[22px] leading-[28px] text-foreground">
            {s.title}
          </Text>
          <Text className="text-[17px] leading-[26px] text-foreground">{s.body}</Text>
        </View>
      ))}
    </View>
  );
}
