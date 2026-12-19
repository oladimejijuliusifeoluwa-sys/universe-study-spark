import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/post-like/$id")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "togglePostLike",
        input: z.object({ id: z.uuid() }),
        output: z.object({ liked: z.boolean(), likes: z.number() }),
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.rpc("toggle_post_like", { p_post_id: input.id });
          if (error) throw error;
          const row = data[0];
          if (!row || row.likes === null) throw apiError(404, "Post not found");
          return { liked: row.liked, likes: row.likes };
        },
      }),
    ),
  },
});
