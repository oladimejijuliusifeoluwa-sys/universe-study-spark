import { useState } from "react";
import { View } from "react-native";

import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { FACULTIES, type Faculty, type Level, LEVELS, SCHOOLS } from "@/lib/types";

import { Chip } from "./Chip";
import { BigButton } from "./parts";

export interface ProfileFields {
  name: string;
  school: string;
  faculty: Faculty;
  level: Level;
}

function Label({ children }: { children: string }) {
  return <Text className="pb-stack pt-inset text-[17px] font-bold text-foreground">{children}</Text>;
}

export function ProfileForm({
  initial,
  submitLabel,
  busy,
  error,
  onSubmit,
}: {
  initial: Partial<ProfileFields>;
  submitLabel: string;
  busy: boolean;
  error: string | null;
  onSubmit: (fields: ProfileFields) => void;
}) {
  const known = (SCHOOLS as readonly string[]).includes(initial.school ?? "");
  const [name, setName] = useState(initial.name ?? "");
  const [school, setSchool] = useState<string | null>(initial.school ? (known ? initial.school : "Other") : null);
  const [other, setOther] = useState(initial.school && !known ? initial.school : "");
  const [faculty, setFaculty] = useState<Faculty | null>(initial.faculty ?? null);
  const [level, setLevel] = useState<Level | null>(initial.level ?? null);

  const schoolName = school === "Other" ? other.trim() : school;
  const ready = name.trim().length > 0 && !!schoolName && !!faculty && !!level;

  return (
    <View>
      <Label>Your name</Label>
      <Input
        value={name}
        onChangeText={setName}
        placeholder="e.g. Tolu Adebayo"
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        maxLength={60}
        className="min-h-[56px] text-[17px]"
      />

      <Label>School</Label>
      <View className="flex-row flex-wrap gap-stack">
        {[...SCHOOLS, "Other"].map((s) => (
          <Chip key={s} label={s} selected={school === s} onPress={() => setSchool(s)} />
        ))}
      </View>
      {school === "Other" ? (
        <Input
          value={other}
          onChangeText={setOther}
          placeholder="Type your school"
          autoCapitalize="characters"
          maxLength={40}
          className="mt-item min-h-[56px] text-[17px]"
        />
      ) : null}

      <Label>Faculty</Label>
      <View className="flex-row flex-wrap gap-stack">
        {FACULTIES.map((f) => (
          <Chip key={f} label={f} selected={faculty === f} onPress={() => setFaculty(f)} />
        ))}
      </View>

      <Label>Level</Label>
      <View className="flex-row flex-wrap gap-stack">
        {LEVELS.map((l) => (
          <Chip key={l} label={`${l} Level`} selected={level === l} onPress={() => setLevel(l)} />
        ))}
      </View>

      {error ? <Text className="pt-inset text-[17px] text-destructive">{error}</Text> : null}
      <View className="pt-group">
        <BigButton
          label={busy ? "Saving..." : submitLabel}
          disabled={!ready || busy}
          onPress={() => {
            if (ready && schoolName && faculty && level) onSubmit({ name: name.trim(), school: schoolName, faculty, level });
          }}
        />
      </View>
    </View>
  );
}
