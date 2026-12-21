import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers } from "@/lib/api-route";
import { Comment, Post } from "@/lib/api-schemas/universe";
import { listPostRows, requireProfile, serverDb } from "@/lib/universe-data";

export const Route = createFileRoute("/api/public/posts/$id")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getPost",
        input: z.object({ id: z.uuid() }),
        output: z.object({ post: Post, comments: z.array(Comment) }),
        handler: async ({ input, supabase, userId }) => {
          await requireProfile(supabase, userId);
          const admin = await serverDb();
          const [posts, comments] = await Promise.all([
            listPostRows(supabase, { id: input.id, limit: 1 }),
            admin
              .from("comments")
              .select("id, content, created_at, profiles!comments_user_id_fkey(name, avatar_url, school, level)")
              .eq("post_id", input.id)
              .order("created_at")
              .order("id")
              .limit(200),
          ]);
          const post = posts[0];
          if (!post) throw apiError(404, "Post not found");
          if (comments.error) throw comments.error;
          return {
            post,
            comments: comments.data.map((c) => ({
              id: c.id,
              userName: c.profiles?.name ?? "Student",
              avatarUrl: c.profiles?.avatar_url ?? null,
              school: c.profiles?.school ?? "",
              level: c.profiles?.level ?? 100,
              content: c.content,
              createdAt: new Date(c.created_at).toISOString(),
            })),
          };
        },
      }),
    ),
  },
});
