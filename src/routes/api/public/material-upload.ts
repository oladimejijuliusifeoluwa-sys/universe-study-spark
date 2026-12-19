import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPost } from "@/lib/api-route";
import { requireProfile } from "@/lib/universe-data";

export const Route = createFileRoute("/api/public/material-upload")({
  server: {
    handlers: apiHandlers(
      // Step 1 of an upload: a one-time address the phone sends the PDF file to, inside the student's own folder.
      apiPost({
        name: "createMaterialUpload",
        output: z.object({ path: z.string(), uploadUrl: z.string() }),
        handler: async ({ supabase, userId }) => {
          await requireProfile(supabase, userId);
          const path = `${userId}/${crypto.randomUUID()}.pdf`;
          const { data, error } = await supabase.storage.from("materials").createSignedUploadUrl(path);
          if (error) throw error;
          return { path, uploadUrl: data.signedUrl };
        },
      }),
    ),
  },
});
