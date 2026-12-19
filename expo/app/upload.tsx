import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip } from "@/components/app/Chip";
import { AiWaiting } from "@/components/app/ExplainTab";
import { BigButton, Icon } from "@/components/app/parts";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { ApiError } from "@/lib/api.gen";
import { MAX_PDF_BYTES, pdfPickerAvailable, type PickedPdf, pickPdf } from "@/lib/pickPdf";
import { useSession } from "@/lib/session";
import { store } from "@/lib/store";
import { useThemeColors } from "@/lib/theme";
import { FACULTIES, type Faculty } from "@/lib/types";
import { useAsync } from "@/lib/useAsync";

export default function UploadScreen() {
  const params = useLocalSearchParams<{ course?: string }>();
  const { profile } = useSession();
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const all = useAsync(() => store.allCourses(), "all");
  const preset = all.data?.find((x) => x.id === params.course);
  const [facultyPick, setFaculty] = useState<Faculty | null>(null);
  const [coursePick, setCourse] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<PickedPdf | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const faculty = facultyPick ?? preset?.faculty ?? profile.faculty;
  const courseId = coursePick ?? preset?.id ?? null;
  const courses = (all.data ?? []).filter((x) => x.faculty === faculty);

  const choose = async () => {
    setError(null);
    try {
      const picked = await pickPdf();
      if (!picked) return;
      if (picked.size !== null && picked.size > MAX_PDF_BYTES) {
        setError("That PDF is larger than 10 MB. Please choose a smaller file.");
        return;
      }
      setFile(picked);
      if (!title.trim()) setTitle(picked.name.replace(/\.pdf$/i, "").replace(/[_-]+/g, " "));
    } catch {
      setError("We could not open your files. Please try again.");
    }
  };

  const upload = () => {
    if (!courseId || !file) return;
    setBusy(true);
    setError(null);
    store.upload({ courseId, title: title.trim(), file }).then(
      ({ id }) => router.replace({ pathname: "/material/[id]", params: { id } }),
      (failure) => {
        const status = failure instanceof ApiError ? failure.status : 0;
        setError(
          status === 422
            ? "That file is not a PDF. Please choose a PDF file."
            : status === 413
              ? "That PDF is larger than 10 MB. Please choose a smaller file."
              : "We could not upload your PDF. Check your network and try again.",
        );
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
        {busy ? (
          <AiWaiting label="Uploading your PDF..." />
        ) : (
          <>
            <Text className="pb-stack text-[17px] font-bold text-foreground">Course</Text>
            <View className="flex-row flex-wrap gap-stack">
              {FACULTIES.map((f) => (
                <Chip key={f} label={f} selected={f === faculty} onPress={() => { setFaculty(f); setCourse(null); }} />
              ))}
            </View>
            <Text className="pb-stack pt-inset text-[15px] text-muted-foreground">Pick the course this note is for</Text>
            <View className="flex-row flex-wrap gap-stack">
              {courses.map((course) => (
                <Chip key={course.id} label={`${course.code} ${course.title}`} selected={course.id === courseId} onPress={() => setCourse(course.id)} />
              ))}
            </View>

            <Text className="pb-stack pt-group text-[17px] font-bold text-foreground">Title</Text>
            <Input
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Bones of the Upper Limb"
              maxLength={120}
              className="min-h-[56px] text-[17px]"
            />

            <Text className="pb-stack pt-group text-[17px] font-bold text-foreground">PDF file</Text>
            {pdfPickerAvailable ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={file ? `Change PDF. Chosen: ${file.name}` : "Choose PDF"}
                onPress={choose}
                className="min-h-[72px] flex-row items-center gap-item rounded-control bg-card px-inset active:bg-secondary"
              >
                <Icon name="doc.text.fill" size={28} color={c.primary} />
                <View className="flex-1">
                  <Text className="text-[17px] font-semibold text-foreground">{file ? file.name : "Choose PDF"}</Text>
                  <Text className="text-[15px] text-muted-foreground">{file ? "Tap to change" : "Up to 10 MB"}</Text>
                </View>
              </Pressable>
            ) : (
              <Text className="text-[17px] leading-[24px] text-muted-foreground">
                Choosing a file is not ready on this phone yet. The app is updating itself; close and reopen it in a few minutes.
              </Text>
            )}

            {error ? <Text className="pt-inset text-[17px] text-destructive">{error}</Text> : null}
            <View className="pt-group">
              <BigButton label="Upload PDF" disabled={!courseId || !file || title.trim().length === 0} onPress={upload} />
            </View>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
