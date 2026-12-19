import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { Course, Faculty, Level } from "@/lib/api-schemas/universe";
import { listCoursesWithStats } from "@/lib/universe-data";

export const Route = createFileRoute("/api/public/courses")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listCourses",
        input: z.object({ faculty: Faculty.optional(), level: Level.optional() }),
        output: z.object({ courses: z.array(Course) }),
        handler: async ({ input, supabase }) => ({
          courses: await listCoursesWithStats(supabase, {
            ...(input.faculty ? { faculty: input.faculty } : {}),
            ...(input.level ? { level: input.level } : {}),
          }),
        }),
      }),
    ),
  },
});
