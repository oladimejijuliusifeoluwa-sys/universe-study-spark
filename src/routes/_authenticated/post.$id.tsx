import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Send } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Avatar, LevelBadge, LoadFailed, quietLink, SkeletonRows } from "@/components/app/parts";
import { PostCard } from "@/components/app/rows";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ago, pageHead } from "@/lib/format";
import { api } from "@/lib/web-api";
import { postQuery } from "@/lib/web-queries";

export const Route = createFileRoute("/_authenticated/post/$id")({
  head: () => pageHead("Post", "A student's post and the comments on it."),
  component: PostPage,
});

function PostPage() {
  const { id } = Route.useParams();
  const queryClient = useQueryClient();
  const detail = useQuery(postQuery(id));
  const [text, setText] = useState("");
  const send = useMutation({
    mutationFn: () => api.addComment(id, text.trim()),
    onSuccess: () => {
      setText("");
      for (const key of [["post", id], ["posts"], ["home"]]) void queryClient.invalidateQueries({ queryKey: key });
    },
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (text.trim()) send.mutate();
  };

  if (detail.isPending) return <SkeletonRows />;
  if (detail.isError) return <LoadFailed what="this post" error={detail.error} onRetry={() => void detail.refetch()} />;
  const { post, comments } = detail.data;

  return (
    <>
      <Link to="/social" className={`${quietLink} inline-block pt-6`}>
        Back to Social
      </Link>
      <PostCard post={post} />
      <h2 className="font-display text-foreground pt-4 pb-2 text-[22px] leading-7 font-bold">Comments</h2>
      {comments.length === 0 ? <p className="text-muted-foreground py-2 text-[17px]">No comments yet. Be the first to reply.</p> : null}
      <ul>
        {comments.map((comment) => (
          <li key={comment.id} className="flex gap-3 py-3">
            <Avatar name={comment.userName} url={comment.avatarUrl} size={36} />
            <div className="min-w-0 flex-1 space-y-1">
              <p className="flex flex-wrap items-center gap-2">
                <span className="text-foreground text-[15px] font-bold">{comment.userName}</span>
                <LevelBadge school={comment.school} level={comment.level} />
                <span className="text-muted-foreground text-[13px]">{ago(comment.createdAt)}</span>
              </p>
              <p className="text-foreground text-[17px] leading-6 whitespace-pre-wrap">{comment.content}</p>
            </div>
          </li>
        ))}
      </ul>
      {send.isError ? <p className="text-destructive pt-2 text-[15px]">We could not send your comment. Please try again.</p> : null}
      <form onSubmit={submit} className="flex gap-2 pt-3">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a comment"
          aria-label="Write a comment"
          maxLength={500}
          className="h-14 flex-1 rounded-2xl text-[17px] md:text-[17px]"
        />
        <Button type="submit" size="big" aria-label="Send comment" disabled={send.isPending || text.trim().length === 0}>
          <Send aria-hidden />
        </Button>
      </form>
    </>
  );
}
