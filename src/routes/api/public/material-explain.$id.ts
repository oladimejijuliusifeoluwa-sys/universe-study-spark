import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { Explanation } from "@/lib/api-schemas/universe";
import { aiFailure, requireProfile } from "@/lib/universe-data";

const Stored = z.object({
  summary: z.string(),
  key_points: z.array(z.string()),
  terms: z.array(z.object({ term: z.string(), meaning: z.string(), example: z.string() })),
  pidgin: z.array(z.string()),
});

export const Route = createFileRoute("/api/public/material-explain/$id")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "explainMaterial",
        input: z.object({ id: z.uuid() }),
        output: Explanation,
        handler: async ({ input, supabase, userId }) => {
          await requireProfile(supabase, userId);
          const { data, error } = await supabase
            .from("materials")
            .select("id, extracted_text, word_count, explanation")
            .eq("id", input.id)
            .maybeSingle();
          if (error) throw error;
          if (!data) throw apiError(404, "Note not found");

          // Saved once per PDF: every later student gets the same explanation without another AI call.
          const cached = Stored.safeParse(data.explanation);
          let explanation = cached.success ? cached.data : null;
          if (!explanation) {
            if (data.word_count < 30) throw apiError(422, "This PDF has no readable text");
            try {
              const { explainPdf } = await import("@/lib/ai.server");
              explanation = await explainPdf(data.extracted_text);
            } catch (failure) {
              return aiFailure(failure);
            }
            const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
            const saved = await supabaseAdmin.from("materials").update({ explanation }).eq("id", data.id);
            if (saved.error) console.error("Saving explanation failed", saved.error.code);
          }
          return {
            summary: explanation.summary,
            keyPoints: explanation.key_points,
            terms: explanation.terms,
            pidgin: explanation.pidgin,
          };
        },
      }),
    ),
  },
});
