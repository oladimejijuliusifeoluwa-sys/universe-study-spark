import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { Attempt, Material, Profile } from "@/lib/api-schemas/universe";
import { listMaterials, requireProfile, serverDb } from "@/lib/universe-data";

export const Route = createFileRoute("/api/public/profile")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getProfileOverview",
        output: z.object({
          profile: Profile,
          uploadsCount: z.number(),
          rankInSchool: z.number(),
          uploads: z.array(Material),
          attempts: z.array(Attempt),
        }),
        handler: async ({ supabase, userId }) => {
          const profile = await requireProfile(supabase, userId);
          const admin = await serverDb();
          const [uploads, uploadsCount, ahead, attempts] = await Promise.all([
            listMaterials({ uploadedBy: userId, limit: 50 }),
            supabase.from("materials").select("id", { count: "exact", head: true }).eq("uploaded_by", userId),
            admin
              .from("profiles")
              .select("id", { count: "exact", head: true })
              .eq("school", profile.school)
              .gt("total_score", profile.totalScore),
            supabase
              .from("cbt_attempts")
              .select("id, material_id, score, total, created_at, materials!cbt_attempts_material_id_fkey(title, courses!materials_course_id_fkey(code))")
              .order("created_at", { ascending: false })
              .order("id")
              .limit(50),
          ]);
          if (uploadsCount.error) throw uploadsCount.error;
          if (ahead.error) throw ahead.error;
          if (attempts.error) throw attempts.error;
          return {
            profile,
            uploadsCount: uploadsCount.count ?? uploads.length,
            rankInSchool: (ahead.count ?? 0) + 1,
            uploads,
            attempts: attempts.data.map((a) => ({
              id: a.id,
              materialId: a.material_id,
              materialTitle: a.materials?.title ?? "Deleted note",
              courseCode: a.materials?.courses?.code ?? "",
              score: a.score,
              total: a.total,
              createdAt: new Date(a.created_at).toISOString(),
            })),
          };
        },
      }),
    ),
  },
});
