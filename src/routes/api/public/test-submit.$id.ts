import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { OptionKey, TestQuestion } from "@/lib/api-schemas/universe";
import { grade } from "@/lib/cbt";

const Stored = z.array(
  z.object({
    question: z.string(),
    options: z.object({ A: z.string(), B: z.string(), C: z.string(), D: z.string() }),
    correct_answer: OptionKey,
    explanation: z.string(),
  }),
);

export const Route = createFileRoute("/api/public/test-submit/$id")({
  server: {
    handlers: apiHandlers(
      // Marks the test on the server, saves the result once and adds the score to the student's total.
      apiPost({
        name: "submitCbtTest",
        input: z.object({ id: z.uuid(), answers: z.array(OptionKey.nullable()).max(40) }),
        output: z.object({
          score: z.number(),
          total: z.number(),
          percent: z.number(),
          passed: z.boolean(),
          review: z.array(
            TestQuestion.extend({ chosen: OptionKey.nullable(), correctAnswer: OptionKey, explanation: z.string() }),
          ),
        }),
        handler: async ({ input, userId }) => {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const test = await supabaseAdmin
            .from("cbt_tests")
            .select("id, questions, submitted_at")
            .eq("id", input.id)
            .eq("user_id", userId)
            .maybeSingle();
          if (test.error) throw test.error;
          if (!test.data) throw apiError(404, "Test not found");
          if (test.data.submitted_at) throw apiError(409, "This test was already submitted");
          const questions = Stored.parse(test.data.questions);
          const answers = questions.map((_, i) => input.answers[i] ?? null);
          const result = grade(questions, answers);

          const recorded = await supabaseAdmin.rpc("record_cbt_attempt", {
            p_test_id: test.data.id,
            p_user_id: userId,
            p_score: result.score,
            p_total: result.total,
            p_answers: answers,
          });
          if (recorded.error) throw recorded.error;
          if (!recorded.data) throw apiError(409, "This test was already submitted");

          return {
            ...result,
            review: questions.map((q, i) => ({
              question: q.question,
              options: q.options,
              chosen: answers[i] ?? null,
              correctAnswer: q.correct_answer,
              explanation: q.explanation,
            })),
          };
        },
      }),
    ),
  },
});
