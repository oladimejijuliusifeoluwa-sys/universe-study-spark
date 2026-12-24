import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { LoadFailed, SkeletonRows } from "@/components/app/parts";
import { MaterialRow } from "@/components/app/rows";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/format";
import { courseQuery } from "@/lib/web-queries";

export const Route = createFileRoute("/_authenticated/courses/$id")({
  head: () => pageHead("Course", "Notes students have shared for this course and its average CBT score."),
  component: CoursePage,
});

function CoursePage() {
  const { id } = Route.useParams();
  const detail = useQuery(courseQuery(id));

  if (detail.isPending) return <SkeletonRows />;
  if (detail.isError) return <LoadFailed what="this course" error={detail.error} onRetry={() => void detail.refetch()} />;
  const { course, materials } = detail.data;

  return (
    <>
      <div className="space-y-2 pt-6 pb-4">
        <h1 className="font-display text-foreground text-[34px] leading-[1.15] font-extrabold">{course.code}</h1>
        <p className="text-muted-foreground text-[17px]">
          {course.title} · {course.faculty} · {course.level} Level
        </p>
        <div className="flex gap-8 pt-2">
          <div>
            <p className="font-display text-primary-deep text-[28px] leading-[34px] font-bold tabular-nums">{course.pdfCount}</p>
            <p className="text-muted-foreground text-[13px]">{course.pdfCount === 1 ? "PDF" : "PDFs"}</p>
          </div>
          <div>
            <p className="font-display text-primary-deep text-[28px] leading-[34px] font-bold tabular-nums">
              {course.avgScore === null ? "–" : `${Math.round(course.avgScore)}%`}
            </p>
            <p className="text-muted-foreground text-[13px]">Average CBT score</p>
          </div>
        </div>
      </div>
      {materials.length === 0 ? (
        <div className="space-y-3 py-4">
          <p className="text-muted-foreground text-[17px]">No PDFs for this course yet. Be the first to share your note.</p>
          <Button asChild size="big">
            <Link to="/upload" search={{ course: id }}>
              Upload PDF
            </Link>
          </Button>
        </div>
      ) : (
        materials.map((material) => <MaterialRow key={material.id} material={material} showCourse={false} />)
      )}
    </>
  );
}
