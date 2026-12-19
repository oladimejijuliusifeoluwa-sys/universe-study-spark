import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers } from "@/lib/api-route";
import { Course, Material } from "@/lib/api-schemas/universe";
import { listCoursesWithStats, listMaterials } from "@/lib/universe-data";

export const Route = createFileRoute("/api/public/courses/$id")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getCourse",
        input: z.object({ id: z.uuid() }),
        output: z.object({ course: Course, materials: z.array(Material) }),
        handler: async ({ input, supabase }) => {
          const [courses, materials] = await Promise.all([
            listCoursesWithStats(supabase, { id: input.id }),
            listMaterials(supabase, { courseId: input.id, limit: 100 }),
          ]);
          const course = courses[0];
          if (!course) throw apiError(404, "Course not found");
          return { course, materials };
        },
      }),
    ),
  },
});
