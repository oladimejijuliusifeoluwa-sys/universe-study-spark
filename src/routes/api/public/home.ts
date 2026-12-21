import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { Course, Leader, Material, Post } from "@/lib/api-schemas/universe";
import { listCoursesWithStats, listMaterials, listPostRows, requireProfile, serverDb } from "@/lib/universe-data";

export const Route = createFileRoute("/api/public/home")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getHome",
        output: z.object({
          courses: z.array(Course),
          trending: z.array(Material),
          leaderboard: z.array(Leader),
          feed: z.array(Post),
        }),
        handler: async ({ supabase, userId }) => {
          const me = await requireProfile(supabase, userId);
          const admin = await serverDb();
          const [courses, trending, leaders] = await Promise.all([
            listCoursesWithStats(supabase, { faculty: me.faculty, level: me.level }),
            listMaterials({ trending: true, limit: 5 }),
            admin
              .from("profiles")
              .select("id, name, school, level, total_score")
              .order("total_score", { ascending: false })
              .order("id")
              .limit(10),
          ]);
          if (leaders.error) throw leaders.error;
          let feed = await listPostRows(supabase, { school: me.school, limit: 2 });
          if (feed.length === 0) feed = await listPostRows(supabase, { limit: 2 });
          return {
            courses,
            trending,
            leaderboard: leaders.data.map((p) => ({
              id: p.id,
              name: p.name,
              school: p.school,
              level: p.level,
              totalScore: p.total_score,
            })),
            feed,
          };
        },
      }),
    ),
  },
});
