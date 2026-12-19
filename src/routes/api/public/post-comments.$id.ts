import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPost } from "@/lib/api-route";
import { Comment } from "@/lib/api-schemas/universe";
import { requireProfile } from "@/lib/universe-data";

export const Route = createFileRoute("/api/public/post-comments/$id")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "addComment",
        input: z.object({ id: z.uuid(), content: z.string().trim().min(1).max(400) }),
        output: Comment,
        handler: async ({ input, supabase, userId }) => {
          const me = await requireProfile(supabase, userId);
          const { data, error } = await supabase
            .from("comments")
            .insert({ post_id: input.id, content: input.content })
            .select("id, content, created_at")
            .single();
          if (error) throw error;
          return {
            id: data.id,
            userName: me.name,
            avatarUrl: me.avatarUrl,
            school: me.school,
            level: me.level,
            content: data.content,
            createdAt: new Date(data.created_at).toISOString(),
          };
        },
      }),
    ),
  },
});
