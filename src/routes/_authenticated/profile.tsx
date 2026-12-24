import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Avatar, CourseTag, LevelBadge, LoadFailed, SectionTitle, SkeletonRows } from "@/components/app/parts";
import { MaterialRow } from "@/components/app/rows";
import { Button } from "@/components/ui/button";
import { useProfile } from "@/hooks/use-profile";
import { ago, pageHead } from "@/lib/format";
import { cn } from "@/lib/utils";
import { profileQuery } from "@/lib/web-queries";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => pageHead("Profile", "Your total CBT score, your uploads and your test history."),
  component: ProfilePage,
});

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex-1 space-y-1 text-center">
      <p className="font-display text-primary-deep text-[28px] leading-[34px] font-extrabold tabular-nums">{value}</p>
      <p className="text-muted-foreground text-[13px]">{label}</p>
    </div>
  );
}

function ProfilePage() {
  const profile = useProfile();
  const info = useQuery(profileQuery);
  const data = info.data;

  return (
    <>
      <div className="flex flex-col items-center gap-3 pt-8 text-center">
        <Avatar name={profile.name} url={profile.avatarUrl} size={88} />
        <h1 className="font-display text-foreground text-[28px] leading-[34px] font-extrabold">{profile.name}</h1>
        <LevelBadge school={profile.school} level={profile.level} />
        <p className="text-muted-foreground text-[17px]">Faculty of {profile.faculty}</p>
      </div>
      <div className="bg-card mt-8 flex rounded-3xl py-4">
        <Stat value={String(data?.profile.totalScore ?? profile.totalScore)} label="Total CBT score" />
        <Stat value={data ? String(data.uploadsCount) : "–"} label="PDFs uploaded" />
        <Stat value={data?.rankInSchool ? `#${data.rankInSchool}` : "–"} label={`Rank in ${profile.school}`} />
      </div>
      <Button asChild variant="quiet" size="big" className="mt-4 w-full">
        <Link to="/edit-profile">Edit Profile</Link>
      </Button>

      {!data && info.isPending ? <SkeletonRows /> : null}
      {!data && info.isError ? <LoadFailed what="your profile" onRetry={() => void info.refetch()} /> : null}

      {data ? (
        <>
          <SectionTitle>My Uploads</SectionTitle>
          {data.uploads.length === 0 ? (
            <div className="space-y-3">
              <p className="text-muted-foreground text-[17px]">Notes you upload will show here.</p>
              <Button asChild size="big">
                <Link to="/upload">Upload PDF</Link>
              </Button>
            </div>
          ) : (
            data.uploads.map((material) => <MaterialRow key={material.id} material={material} />)
          )}

          <SectionTitle>My CBT History</SectionTitle>
          {data.attempts.length === 0 ? (
            <p className="text-muted-foreground text-[17px]">Your test scores will show here after your first CBT test.</p>
          ) : (
            data.attempts.map((a) => {
              const passed = a.total > 0 && a.score / a.total >= 0.5;
              return (
                <div key={a.id} className="border-border grid min-h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b py-3 last:border-b-0">
                  <div className="min-w-0 space-y-1">
                    <p className="text-foreground truncate text-[17px] leading-[22px] font-semibold">{a.materialTitle}</p>
                    <p className="text-muted-foreground flex items-center gap-2 text-[15px]">
                      {a.courseCode ? <CourseTag code={a.courseCode} /> : null}
                      {ago(a.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={cn("font-display text-[22px] leading-[26px] font-bold tabular-nums", passed ? "text-primary-deep" : "text-destructive")}>
                      {a.score}/{a.total}
                    </p>
                    <p className="text-muted-foreground text-[13px]">{passed ? "Pass" : "Fail"}</p>
                  </div>
                </div>
              );
            })
          )}
        </>
      ) : null}
    </>
  );
}
