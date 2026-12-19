import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { TestQuestion } from "@/lib/api-schemas/universe";
import { balanceAnswers, questionCountFor, SHORT_PDF_WARNING, SHORT_TEST_QUESTIONS, type StoredQuestion } from "@/lib/cbt";
import { aiFailure, requireProfile } from "@/lib/universe-data";

const Previous = z.array(z.object({ question: z.string() }));

export const Route = createFileRoute("/api/public/material-tests/$id")({
  server: {
    handlers: apiHandlers(
      // Makes a new test from the PDF. The correct answers stay on the server until the test is submitted.
      apiPost({
        name: "startCbtTest",
        input: z.object({ id: z.uuid() }),
        output: z.object({ testId: z.uuid(), questions: z.array(TestQuestion), warning: z.string().nullable() }),
        handler: async ({ input, supabase, userId }) => {
          await requireProfile(supabase, userId);
          const { data, error } = await supabase
            .from("materials")
            .select("id, extracted_text, word_count")
            .eq("id", input.id)
            .maybeSingle();
          if (error) throw error;
          if (!data) throw apiError(404, "Note not found");
          if (data.word_count < 50) throw apiError(422, "This PDF has too little readable text for a test");

          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const earlier = await supabaseAdmin
            .from("cbt_tests")
            .select("questions")
            .eq("user_id", userId)
            .eq("material_id", data.id)
            .order("created_at", { ascending: false })
            .limit(2);
          const avoid = (earlier.data ?? []).flatMap((t) => {
            const parsed = Previous.safeParse(t.questions);
            return parsed.success ? parsed.data.map((q) => q.question) : [];
          });

          const count = questionCountFor(data.word_count);
          let questions: StoredQuestion[];
          try {
            const { generateQuestions } = await import("@/lib/ai.server");
            questions = balanceAnswers(await generateQuestions(data.extracted_text, count, avoid));
          } catch (failure) {
            return aiFailure(failure);
          }

          const saved = await supabaseAdmin
            .from("cbt_tests")
            .insert({ user_id: userId, material_id: data.id, questions })
            .select("id")
            .single();
          if (saved.error) throw saved.error;
          return {
            testId: saved.data.id,
            questions: questions.map((q) => ({ question: q.question, options: q.options })),
            warning: count === SHORT_TEST_QUESTIONS ? SHORT_PDF_WARNING : null,
          };
        },
      }),
    ),
  },
});
