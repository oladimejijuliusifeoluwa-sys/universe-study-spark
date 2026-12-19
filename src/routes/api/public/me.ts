import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiGet, apiHandlers, apiPut } from "@/lib/api-route";
import { Faculty, Level, Profile } from "@/lib/api-schemas/universe";
import { findProfile, requireProfile } from "@/lib/universe-data";

export const Route = createFileRoute("/api/public/me")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMe",
        output: z.object({ profile: Profile.nullable() }),
        handler: async ({ supabase, userId }) => ({ profile: await findProfile(supabase, userId) }),
      }),
      apiPut({
        name: "saveProfile",
        input: z.object({
          name: z.string().trim().min(1).max(60),
          school: z.string().trim().min(1).max(40),
          faculty: Faculty,
          level: Level,
        }),
        output: Profile,
        handler: async ({ input, supabase, userId }) => {
          const { error } = await supabase.from("profiles").upsert({ id: userId, ...input });
          if (error) throw error;
          return requireProfile(supabase, userId);
        },
      }),
      apiDelete({
        name: "deleteAccount",
        output: z.object({ deleted: z.boolean() }),
        handler: async ({ supabase, userId }) => {
          // The student's own PDFs go first, as the student; then the account itself, which only the server can remove.
          const files = await supabase.storage.from("materials").list(userId, { limit: 1000 });
          if (files.data && files.data.length > 0) {
            await supabase.storage.from("materials").remove(files.data.map((f) => `${userId}/${f.name}`));
          }
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
          if (error) throw error;
          return { deleted: true };
        },
      }),
    ),
  },
});
