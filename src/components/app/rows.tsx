import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ChevronRight, FileText, Heart, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { ago } from "@/lib/format";
import { cn } from "@/lib/utils";
import { api, type Course, type Material, type Post } from "@/lib/web-api";

import { Avatar, CourseTag, LevelBadge } from "./parts";

export function CourseRow({ course }: { course: Course }) {
  const [dept, number] = course.code.split(" ");
  return (
    <Link
      to="/courses/$id"
      params={{ id: course.id }}
      className="hover:bg-card border-border grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border-b px-2 py-3 transition-colors last:border-b-0"
    >
      <span className="bg-primary text-primary-foreground font-display flex h-14 w-[72px] flex-col items-center justify-center rounded-2xl text-[15px] leading-[18px] font-bold">
        <span>{dept}</span>
        <span>{number}</span>
      </span>
      <span className="min-w-0">
        <span className="text-foreground block text-[17px] leading-[22px] font-semibold">{course.title}</span>
        <span className="text-muted-foreground block text-[15px]">
          {course.pdfCount} {course.pdfCount === 1 ? "PDF" : "PDFs"}
        </span>
      </span>
      <span className="text-right">
        <span className="font-display text-primary-deep block text-[22px] leading-[26px] font-bold tabular-nums">
          {course.avgScore === null ? "–" : `${Math.round(course.avgScore)}%`}
        </span>
        <span className="text-muted-foreground block text-[13px]">avg CBT</span>
      </span>
    </Link>
  );
}

export function MaterialRow({ material, showCourse = true }: { material: Material; showCourse?: boolean }) {
  return (
    <Link
      to="/material/$id"
      params={{ id: material.id }}
      className="hover:bg-card border-border grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border-b px-2 py-3 transition-colors last:border-b-0"
    >
      <span className="bg-secondary flex h-[52px] w-11 items-center justify-center rounded-[10px]">
        <FileText className="text-primary size-6" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="text-foreground block text-[17px] leading-[22px] font-semibold">{material.title}</span>
        <span className="text-muted-foreground block truncate text-[15px]">
          {showCourse ? `${material.courseCode} · ` : ""}
          {material.uploaderName}, {material.school} · {material.attempts} {material.attempts === 1 ? "test" : "tests"} taken
        </span>
      </span>
      <ChevronRight className="text-muted-foreground size-4" aria-hidden />
    </Link>
  );
}

export function PostCard({ post, compact = false }: { post: Post; compact?: boolean }) {
  const queryClient = useQueryClient();
  const [like, setLike] = useState({ liked: post.liked, likes: post.likes });
  useEffect(() => setLike({ liked: post.liked, likes: post.likes }), [post.liked, post.likes]);

  const toggle = useMutation({
    mutationFn: () => api.toggleLike(post.id),
    // Shade the heart at once; the server's count replaces the guess when it answers.
    onMutate: () => {
      const before = like;
      setLike({ liked: !before.liked, likes: before.likes + (before.liked ? -1 : 1) });
      return before;
    },
    onSuccess: (result) => {
      setLike(result);
      void queryClient.invalidateQueries({ queryKey: ["posts"] });
      void queryClient.invalidateQueries({ queryKey: ["home"] });
      void queryClient.invalidateQueries({ queryKey: ["post", post.id] });
    },
    onError: (_error, _input, before) => {
      if (before) setLike(before);
      toast.error("We could not save your like. Please try again.");
    },
  });

  return (
    <article className="border-border space-y-2 border-b py-4 last:border-b-0">
      <div className="flex items-center gap-3">
        <Avatar name={post.userName} url={post.avatarUrl} />
        <div className="min-w-0 flex-1">
          <p className="text-foreground truncate text-[17px] leading-[22px] font-semibold">{post.userName}</p>
          <p className="flex flex-wrap items-center gap-2">
            <LevelBadge school={post.school} level={post.level} />
            {post.courseCode ? <CourseTag code={post.courseCode} /> : null}
            <span className="text-muted-foreground text-[13px]">{ago(post.createdAt)}</span>
          </p>
        </div>
      </div>
      {compact ? (
        <Link to="/post/$id" params={{ id: post.id }} className="text-foreground line-clamp-3 block text-[17px] leading-6 whitespace-pre-wrap">
          {post.content}
        </Link>
      ) : (
        <p className="text-foreground text-[17px] leading-6 whitespace-pre-wrap">{post.content}</p>
      )}
      <div className="flex items-center gap-5">
        <button
          type="button"
          aria-pressed={like.liked}
          aria-label={like.liked ? "Unlike this post" : "Like this post"}
          disabled={toggle.isPending}
          onClick={() => toggle.mutate()}
          className="text-muted-foreground flex min-h-11 cursor-pointer items-center gap-1.5 text-[15px] font-semibold"
        >
          <Heart className={cn("size-[22px]", like.liked && "fill-destructive text-destructive")} aria-hidden />
          {like.likes}
        </button>
        <Link
          to="/post/$id"
          params={{ id: post.id }}
          aria-label={`${post.commentCount} comments. Open comments`}
          className="text-muted-foreground flex min-h-11 items-center gap-1.5 text-[15px] font-semibold"
        >
          <MessageCircle className="size-[22px]" aria-hidden />
          {post.commentCount}
        </Link>
      </div>
    </article>
  );
}
