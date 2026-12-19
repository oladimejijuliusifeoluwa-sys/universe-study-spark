import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { Post } from "@/lib/api-schemas/universe";
import { listPostRows, requireProfile } from "@/lib/universe-data";

export const Route = createFileRoute("/api/public/posts")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listPosts",
        input: z.object({ filter: z.enum(["school", "all", "course"]), courseId: z.uuid().optional() }),
        output: z.object({ posts: z.array(Post) }),
        handler: async ({ input, supabase, userId }) => {
          const me = await requireProfile(supabase, userId);
          if (input.filter === "course") {
            if (!input.courseId) return { posts: [] };
            return { posts: await listPostRows(supabase, { courseId: input.courseId, limit: 50 }) };
          }
          return { posts: await listPostRows(supabase, { ...(input.filter === "school" ? { school: me.school } : {}), limit: 50 }) };
        },
      }),
      apiPost({
        name: "createPost",
        input: z.object({ content: z.string().trim().min(1).max(500), courseId: z.uuid().nullable() }),
        output: Post,
        handler: async ({ input, supabase, userId }) => {
          await requireProfile(supabase, userId);
          const { data, error } = await supabase
            .from("posts")
            .insert({ content: input.content, course_id: input.courseId })
            .select("id")
            .single();
          if (error) throw error;
          const [post] = await listPostRows(supabase, { id: data.id, limit: 1 });
          if (!post) throw apiError(404, "Post not found");
          return post;
        },
      }),
    ),
  },
});
