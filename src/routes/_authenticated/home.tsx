import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Avatar, Bubble, LevelBadge, LoadFailed, quietLink, SectionTitle, SkeletonRows } from "@/components/app/parts";
import { MaterialRow, PostCard } from "@/components/app/rows";
import { useProfile } from "@/hooks/use-profile";
import { firstName, pageHead } from "@/lib/format";
import { cn } from "@/lib/utils";
import { homeQuery } from "@/lib/web-queries";

export const Route = createFileRoute("/_authenticated/home")({
  head: () => pageHead("Home", "Your courses, trending notes, the leaderboard and posts from your school."),
  component: HomePage,
});

function HomePage() {
  const profile = useProfile();
  const home = useQuery(homeQuery);
  const data = home.data;

  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 pt-6">
        <div className="space-y-2">
          <h1 className="font-display text-foreground text-[34px] leading-[1.15] font-extrabold">Welcome, {firstName(profile.name)}</h1>
          <LevelBadge school={profile.school} level={profile.level} />
        </div>
        <Link to="/profile" aria-label="Open my profile">
          <Avatar name={profile.name} url={profile.avatarUrl} size={52} />
        </Link>
      </div>

      {!data && home.isPending ? <SkeletonRows count={6} /> : null}
      {!data && home.isError ? <LoadFailed what="your home page" error={home.error} onRetry={() => void home.refetch()} /> : null}

      {data ? (
        <>
          <SectionTitle
            action={
              <Link to="/courses" className={quietLink}>
                All courses
              </Link>
            }
          >
            My Courses
          </SectionTitle>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {data.courses.map((course) => (
              <Link
                key={course.id}
                to="/courses/$id"
                params={{ id: course.id }}
                className="bg-primary text-primary-foreground hover:bg-primary-deep flex min-h-[148px] flex-col justify-between rounded-3xl p-4 transition-colors"
              >
                <span className="font-display text-[28px] leading-8 font-extrabold">{course.code}</span>
                <span>
                  <span className="block text-[15px] leading-5 font-semibold">{course.title}</span>
                  <span className="block text-[13px] font-semibold opacity-90">
                    {course.pdfCount} {course.pdfCount === 1 ? "PDF" : "PDFs"}
                  </span>
                </span>
              </Link>
            ))}
          </div>

          <SectionTitle>Trending Materials</SectionTitle>
          {data.trending.length === 0 ? (
            <p className="text-muted-foreground text-[17px]">Notes students are testing themselves on will show here.</p>
          ) : (
            data.trending.map((material) => <MaterialRow key={material.id} material={material} />)
          )}

          <SectionTitle>Leaderboard</SectionTitle>
          <div className="bg-card rounded-3xl py-2">
            {data.leaderboard.length === 0 ? (
              <p className="text-muted-foreground p-4 text-[17px]">Take a CBT test to be the first on the board.</p>
            ) : null}
            {data.leaderboard.map((row, i) => {
              const me = row.id === profile.id;
              return (
                <div key={row.id} className="flex min-h-14 items-center gap-3 px-4">
                  <Bubble letter={String(i + 1)} size={32} state={i < 3 ? "chosen" : "idle"} />
                  <div className="min-w-0 flex-1">
                    <p className={cn("text-foreground truncate text-[17px] leading-[22px]", me ? "font-bold" : "font-semibold")}>
                      {me ? "You" : row.name}
                    </p>
                    <p className="text-muted-foreground text-[13px]">
                      {row.school} {row.level}L
                    </p>
                  </div>
                  <p className="font-display text-primary-deep text-[22px] leading-[26px] font-bold tabular-nums">{row.totalScore}</p>
                </div>
              );
            })}
          </div>

          <SectionTitle
            action={
              <Link to="/social" className={quietLink}>
                See all
              </Link>
            }
          >
            Social Feed
          </SectionTitle>
          {data.feed.length === 0 ? (
            <p className="text-muted-foreground text-[17px]">Posts from students in your school will show here.</p>
          ) : (
            data.feed.map((post) => <PostCard key={post.id} post={post} compact />)
          )}
        </>
      ) : null}
    </>
  );
}
