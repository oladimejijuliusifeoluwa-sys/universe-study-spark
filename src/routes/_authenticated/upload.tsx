import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import { useState, type FormEvent } from "react";

import { AiWaiting, Chip, PageTitle, SkeletonRows } from "@/components/app/parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useProfile } from "@/hooks/use-profile";
import { pageHead } from "@/lib/format";
import { api, ApiError, FACULTIES, MAX_PDF_BYTES, type Faculty } from "@/lib/web-api";
import { asFaculty, coursesQuery } from "@/lib/web-queries";

export const Route = createFileRoute("/_authenticated/upload")({
  validateSearch: (s: Record<string, unknown>): { course?: string } => (typeof s["course"] === "string" ? { course: s["course"] } : {}),
  head: () => pageHead("Upload a PDF", "Share a PDF note for a course so you and other students can study it."),
  component: UploadPage,
});

const TOO_LARGE = "That PDF is larger than 10 MB. Please choose a smaller file.";
const NOT_PDF = "That file is not a PDF. Please choose a PDF file.";

function UploadPage() {
  const profile = useProfile();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const all = useQuery(coursesQuery());
  const preset = all.data?.courses.find((c) => c.id === search.course);
  const [pickedFaculty, setFaculty] = useState<Faculty | null>(null);
  const [pickedCourse, setCourse] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const faculty = pickedFaculty ?? asFaculty(preset?.faculty) ?? asFaculty(profile.faculty) ?? "Health Sciences";
  const courseId = pickedCourse ?? (pickedFaculty ? null : (preset?.id ?? null));
  const courses = (all.data?.courses ?? []).filter((c) => c.faculty === faculty);

  const send = useMutation({
    mutationFn: api.upload,
    onSuccess: async ({ id }) => {
      for (const key of ["home", "profile", "courses", "course"]) void queryClient.invalidateQueries({ queryKey: [key] });
      await navigate({ to: "/material/$id", params: { id } });
    },
    onError: (failure) => {
      const status = failure instanceof ApiError ? failure.status : 0;
      setError(status === 422 ? NOT_PDF : status === 413 ? TOO_LARGE : "We could not upload your PDF. Check your network and try again.");
    },
  });

  const choose = (picked: File | undefined) => {
    setError(null);
    if (!picked) return;
    if (picked.type !== "application/pdf" && !picked.name.toLowerCase().endsWith(".pdf")) return setError(NOT_PDF);
    if (picked.size > MAX_PDF_BYTES) return setError(TOO_LARGE);
    setFile(picked);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!courseId || !file || !title.trim()) return;
    setError(null);
    send.mutate({ courseId, title: title.trim(), file });
  };

  return (
    <>
      <PageTitle>Upload a PDF</PageTitle>
      {send.isPending ? (
        <AiWaiting label="Uploading your PDF..." />
      ) : (
        <form onSubmit={submit}>
          <p className="text-foreground pb-2 text-[17px] font-bold">Course</p>
          <div className="flex flex-wrap gap-2">
            {FACULTIES.map((f) => (
              <Chip
                key={f}
                label={f}
                selected={f === faculty}
                onClick={() => {
                  setFaculty(f);
                  setCourse(null);
                }}
              />
            ))}
          </div>
          <p className="text-muted-foreground pt-4 pb-2 text-[15px]">Pick the course this note is for</p>
          {all.isPending ? (
            <SkeletonRows count={2} />
          ) : (
            <div className="flex flex-wrap gap-2">
              {courses.map((course) => (
                <Chip key={course.id} label={`${course.code} ${course.title}`} selected={course.id === courseId} onClick={() => setCourse(course.id)} />
              ))}
            </div>
          )}

          <label htmlFor="upload-title" className="text-foreground block pt-8 pb-2 text-[17px] font-bold">
            Title
          </label>
          <Input
            id="upload-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Bones of the Upper Limb"
            maxLength={120}
            className="h-14 rounded-2xl text-[17px] md:text-[17px]"
          />

          <p className="text-foreground pt-8 pb-2 text-[17px] font-bold">PDF file</p>
          <label className="bg-card hover:bg-secondary focus-within:ring-ring flex min-h-[72px] cursor-pointer items-center gap-3 rounded-2xl p-4 transition-colors focus-within:ring-2">
            <FileText className="text-primary size-7 shrink-0" aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="text-foreground block truncate text-[17px] font-semibold">{file ? file.name : "Choose PDF"}</span>
              <span className="text-muted-foreground block text-[15px]">{file ? "Click to change" : "Up to 10 MB"}</span>
            </span>
            <input type="file" accept="application/pdf,.pdf" aria-label="PDF file" className="sr-only" onChange={(e) => choose(e.target.files?.[0])} />
          </label>

          {error ? <p className="text-destructive pt-4 text-[17px]">{error}</p> : null}
          <Button type="submit" size="big" className="mt-8 w-full" disabled={!courseId || !file || title.trim().length === 0}>
            Upload PDF
          </Button>
        </form>
      )}
    </>
  );
}
