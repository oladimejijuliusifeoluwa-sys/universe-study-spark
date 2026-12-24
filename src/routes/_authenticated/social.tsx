import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { Chip, LoadFailed, PageTitle, SkeletonRows } from "@/components/app/parts";
import { PostCard } from "@/components/app/rows";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useProfile } from "@/hooks/use-profile";
import { pageHead } from "@/lib/format";
import { api, type FeedFilter } from "@/lib/web-api";
import { asFaculty, asLevel, coursesQuery, postsQuery } from "@/lib/web-queries";

const FILTERS: { label: string; value: FeedFilter }[] = [
  { label: "My School", value: "school" },
  { label: "All Schools", value: "all" },
  { label: "My Course", value: "course" },
];

export const Route = createFileRoute("/_authenticated/social")({
  validateSearch: (s: Record<string, unknown>): { filter?: FeedFilter; course?: string } => {
    const filter = FILTERS.find((f) => f.value === s["filter"])?.value;
    return {
      ...(filter && filter !== "school" ? { filter } : {}),
      ...(typeof s["course"] === "string" ? { course: s["course"] } : {}),
    };
  },
  head: () => pageHead("Social", "Questions and tips from students in your school and across Nigeria."),
  component: SocialPage,
});

function SocialPage() {
  const profile = useProfile();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const filter = search.filter ?? "school";
  const mine = useQuery(coursesQuery(asFaculty(profile.faculty), asLevel(profile.level)));
  const myCourses = mine.data?.courses ?? [];
  const courseId = filter === "course" ? (myCourses.find((c) => c.id === search.course)?.id ?? myCourses[0]?.id ?? null) : null;
  const feed = useQuery({ ...postsQuery(filter, courseId), enabled: filter !== "course" || !!courseId });

  const [content, setContent] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const post = useMutation({
    mutationFn: () => api.createPost(content.trim(), tag),
    onSuccess: () => {
      setContent("");
      setTag(null);
      void queryClient.invalidateQueries({ queryKey: ["posts"] });
      void queryClient.invalidateQueries({ queryKey: ["home"] });
    },
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (content.trim()) post.mutate();
  };

  return (
    <>
      <PageTitle>Social</PageTitle>
      <form onSubmit={submit} className="bg-card space-y-3 rounded-3xl p-4">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          aria-label="Write a post"
          placeholder="Ask a question or share a tip. e.g. Who understands PHY 101 in OAU?"
          maxLength={1000}
          rows={3}
          className="bg-background rounded-2xl text-[17px] md:text-[17px]"
        />
        {myCourses.length > 0 ? (
          <div>
            <p className="text-foreground pb-2 text-[15px] font-bold">Tag a course (optional)</p>
            <div className="flex flex-wrap gap-2">
              {myCourses.map((c) => (
                <Chip key={c.id} label={c.code} selected={tag === c.id} onClick={() => setTag(tag === c.id ? null : c.id)} />
              ))}
            </div>
          </div>
        ) : null}
        {post.isError ? <p className="text-destructive text-[17px]">We could not send your post. Please try again.</p> : null}
        <Button type="submit" size="big" disabled={post.isPending || content.trim().length === 0}>
          {post.isPending ? "Posting..." : "Post"}
        </Button>
      </form>

      <div className="space-y-3 pt-6 pb-2" role="group" aria-label="Which posts to show">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <Chip
              key={f.value}
              label={f.label}
              selected={f.value === filter}
              onClick={() => void navigate({ to: ".", search: f.value === "school" ? {} : { filter: f.value }, replace: true })}
            />
          ))}
        </div>
        {filter === "course" ? (
          <div className="flex flex-wrap gap-2">
            {myCourses.map((c) => (
              <Chip
                key={c.id}
                label={c.code}
                selected={c.id === courseId}
                onClick={() => void navigate({ to: ".", search: { filter: "course", course: c.id }, replace: true })}
              />
            ))}
          </div>
        ) : null}
      </div>

      {feed.isPending ? (
        <SkeletonRows />
      ) : feed.isError ? (
        <LoadFailed what="the posts" onRetry={() => void feed.refetch()} />
      ) : feed.data.posts.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-foreground text-[17px] font-semibold">No posts here yet</p>
          <p className="text-muted-foreground text-[17px]">Ask a question or share a tip with other students.</p>
        </div>
      ) : (
        feed.data.posts.map((p) => <PostCard key={p.id} post={p} compact />)
      )}
    </>
  );
}
