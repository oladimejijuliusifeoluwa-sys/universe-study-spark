import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { Chip, LoadFailed, PageTitle, SkeletonRows } from "@/components/app/parts";
import { CourseRow } from "@/components/app/rows";
import { useProfile } from "@/hooks/use-profile";
import { pageHead } from "@/lib/format";
import { FACULTIES, LEVELS } from "@/lib/web-api";
import { asFaculty, asLevel, coursesQuery } from "@/lib/web-queries";

export const Route = createFileRoute("/_authenticated/courses/")({
  validateSearch: (s: Record<string, unknown>): { faculty?: string; level?: number } => {
    const faculty = asFaculty(typeof s["faculty"] === "string" ? s["faculty"] : undefined);
    const level = asLevel(Number(s["level"]));
    return { ...(faculty ? { faculty } : {}), ...(level ? { level } : {}) };
  },
  head: () => pageHead("Courses", "Browse courses by faculty and level and open the notes students have shared."),
  component: CoursesPage,
});

function CoursesPage() {
  const profile = useProfile();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const faculty = asFaculty(search.faculty) ?? asFaculty(profile.faculty) ?? "Health Sciences";
  const level = asLevel(search.level) ?? asLevel(profile.level) ?? 100;
  const list = useQuery(coursesQuery(faculty, level));

  return (
    <>
      <PageTitle>Courses</PageTitle>
      <div className="space-y-3 pb-4">
        <div className="flex flex-wrap gap-2">
          {FACULTIES.map((f) => (
            <Chip key={f} label={f} selected={f === faculty} onClick={() => void navigate({ to: ".", search: (prev) => ({ ...prev, faculty: f }), replace: true })} />
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {LEVELS.map((l) => (
            <Chip key={l} label={`${l} Level`} selected={l === level} onClick={() => void navigate({ to: ".", search: (prev) => ({ ...prev, level: l }), replace: true })} />
          ))}
        </div>
      </div>
      {list.isPending ? (
        <SkeletonRows />
      ) : list.isError ? (
        <LoadFailed what="the courses" onRetry={() => void list.refetch()} />
      ) : list.data.courses.length === 0 ? (
        <p className="text-muted-foreground py-8 text-[17px]">
          No {level} Level courses in {faculty} yet.
        </p>
      ) : (
        list.data.courses.map((course) => <CourseRow key={course.id} course={course} />)
      )}
    </>
  );
}
