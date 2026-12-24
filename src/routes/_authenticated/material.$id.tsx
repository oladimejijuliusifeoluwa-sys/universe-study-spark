import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { CbtTest } from "@/components/app/CbtTest";
import { ExplainTab } from "@/components/app/ExplainTab";
import { CourseTag, LoadFailed, SkeletonRows } from "@/components/app/parts";
import { Button } from "@/components/ui/button";
import { ago, pageHead } from "@/lib/format";
import { cn } from "@/lib/utils";
import { materialQuery } from "@/lib/web-queries";

const TABS = [
  { value: "read", label: "Read" },
  { value: "explain", label: "AI Explain" },
  { value: "cbt", label: "CBT Test" },
] as const;
type Tab = (typeof TABS)[number]["value"];

export const Route = createFileRoute("/_authenticated/material/$id")({
  validateSearch: (s: Record<string, unknown>): { tab?: Tab } => {
    const tab = TABS.find((t) => t.value === s["tab"])?.value;
    return tab && tab !== "read" ? { tab } : {};
  },
  head: () => pageHead("Note", "Read this note, get an AI explanation and take a CBT test made from it."),
  component: MaterialPage,
});

function MaterialPage() {
  const { id } = Route.useParams();
  const tab = Route.useSearch().tab ?? "read";
  const navigate = Route.useNavigate();
  const detail = useQuery(materialQuery(id));

  if (detail.isPending) return <SkeletonRows />;
  if (detail.isError) return <LoadFailed what="this note" error={detail.error} onRetry={() => void detail.refetch()} />;
  const mat = detail.data;

  return (
    <>
      <h1 className="font-display text-foreground pt-6 text-[28px] leading-[1.2] font-extrabold">{mat.title}</h1>
      <div role="tablist" aria-label="Study this note" className="bg-secondary my-4 grid grid-cols-3 gap-1 rounded-2xl p-1">
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={tab === t.value}
            onClick={() => void navigate({ to: ".", search: t.value === "read" ? {} : { tab: t.value }, replace: true })}
            className={cn(
              "min-h-11 cursor-pointer rounded-xl text-[15px] font-bold transition-colors",
              tab === t.value ? "bg-background text-primary-deep shadow-sm" : "text-muted-foreground",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      {/* Each tab stays mounted, so a running test or a finished explanation is still there after switching. */}
      <div role="tabpanel" hidden={tab !== "read"} className="space-y-5">
        <div className="bg-card space-y-2 rounded-3xl p-4">
          <CourseTag code={mat.courseCode} />
          <p className="text-foreground text-[17px] font-semibold">{mat.courseTitle}</p>
          <p className="text-muted-foreground text-[15px]">
            Uploaded by {mat.uploaderName}, {mat.school} · {ago(mat.createdAt)}
          </p>
        </div>
        {mat.pdfUrl ? (
          <Button asChild size="big" className="w-full sm:w-auto">
            <a href={mat.pdfUrl} target="_blank" rel="noreferrer">
              Open PDF
            </a>
          </Button>
        ) : null}
        {mat.text.trim() ? (
          <p className="text-foreground text-[17px] leading-7 whitespace-pre-wrap">{mat.text}</p>
        ) : (
          <p className="text-muted-foreground text-[17px]">
            We could not read any text in this PDF. It may be a scanned picture. Open the PDF to read it.
          </p>
        )}
      </div>
      <div role="tabpanel" hidden={tab !== "explain"}>
        <ExplainTab materialId={mat.id} explanation={mat.explanation} />
      </div>
      <div role="tabpanel" hidden={tab !== "cbt"}>
        <CbtTest materialId={mat.id} />
      </div>
    </>
  );
}
