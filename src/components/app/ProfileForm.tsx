import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FACULTIES, LEVELS, SCHOOLS, type Faculty, type Level, type ProfileFields } from "@/lib/web-api";

import { Chip } from "./parts";

function Label({ children, htmlFor }: { children: string; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="text-foreground block pt-5 pb-2 text-[17px] font-bold">
      {children}
    </label>
  );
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

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (ready && schoolName && faculty && level) onSubmit({ name: name.trim(), school: schoolName, faculty, level });
  };

  return (
    <form onSubmit={submit}>
      <Label htmlFor="profile-name">Your name</Label>
      <Input
        id="profile-name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g. Tolu Adebayo"
        autoComplete="name"
        maxLength={60}
        className="h-14 rounded-2xl text-[17px] md:text-[17px]"
      />

      <Label>School</Label>
      <div className="flex flex-wrap gap-2">
        {[...SCHOOLS, "Other"].map((s) => (
          <Chip key={s} label={s} selected={school === s} onClick={() => setSchool(s)} />
        ))}
      </div>
      {school === "Other" ? (
        <Input
          value={other}
          onChange={(e) => setOther(e.target.value)}
          placeholder="Type your school"
          aria-label="Your school"
          maxLength={40}
          className="mt-3 h-14 rounded-2xl text-[17px] md:text-[17px]"
        />
      ) : null}

      <Label>Faculty</Label>
      <div className="flex flex-wrap gap-2">
        {FACULTIES.map((f) => (
          <Chip key={f} label={f} selected={faculty === f} onClick={() => setFaculty(f)} />
        ))}
      </div>

      <Label>Level</Label>
      <div className="flex flex-wrap gap-2">
        {LEVELS.map((l) => (
          <Chip key={l} label={`${l} Level`} selected={level === l} onClick={() => setLevel(l)} />
        ))}
      </div>

      {error ? <p className="text-destructive pt-4 text-[17px]">{error}</p> : null}
      <Button type="submit" size="big" className="mt-8 w-full" disabled={!ready || busy}>
        {busy ? "Saving..." : submitLabel}
      </Button>
    </form>
  );
}
