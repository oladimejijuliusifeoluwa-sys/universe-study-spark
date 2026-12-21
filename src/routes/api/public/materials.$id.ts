import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers } from "@/lib/api-route";
import { Explanation, Material } from "@/lib/api-schemas/universe";
import { requireProfile, serverDb } from "@/lib/universe-data";

const Stored = z.object({
  summary: z.string(),
  key_points: z.array(z.string()),
  terms: z.array(z.object({ term: z.string(), meaning: z.string(), example: z.string() })),
  pidgin: z.array(z.string()),
});

// The server can reach the file store at another address than phones do, so the link is moved to the public one.
function publicUrl(signedUrl: string): string {
  const base = import.meta.env["VITE_SUPABASE_URL"] as string | undefined;
  if (!base) return signedUrl;
  const url = new URL(signedUrl);
  return `${base.replace(/\/+$/, "")}${url.pathname}${url.search}`;
}

export const Route = createFileRoute("/api/public/materials/$id")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMaterial",
        input: z.object({ id: z.uuid() }),
        output: Material.extend({
          pdfUrl: z.string().nullable(),
          text: z.string(),
          wordCount: z.number(),
          explanation: Explanation.nullable(),
        }),
        handler: async ({ input, supabase, userId }) => {
          await requireProfile(supabase, userId);
          const admin = await serverDb();
          const { data, error } = await admin
            .from("materials")
            .select(
              "id, course_id, title, school, created_at, attempts_count, pdf_path, extracted_text, word_count, explanation, courses!materials_course_id_fkey(code, title), profiles!materials_uploaded_by_fkey(name)",
            )
            .eq("id", input.id)
            .maybeSingle();
          if (error) throw error;
          if (!data) throw apiError(404, "Note not found");
          // Students cannot open each other's files directly; the link lasts an hour and is made only for a note that exists.
          const signed = await admin.storage.from("materials").createSignedUrl(data.pdf_path, 3600);
          const saved = Stored.safeParse(data.explanation);
          return {
            id: data.id,
            courseId: data.course_id,
            courseCode: data.courses?.code ?? "",
            courseTitle: data.courses?.title ?? "",
            title: data.title,
            uploaderName: data.profiles?.name ?? "Student",
            school: data.school,
            createdAt: new Date(data.created_at).toISOString(),
            attempts: data.attempts_count,
            pdfUrl: signed.data ? publicUrl(signed.data.signedUrl) : null,
            text: data.extracted_text,
            wordCount: data.word_count,
            explanation: saved.success
              ? { summary: saved.data.summary, keyPoints: saved.data.key_points, terms: saved.data.terms, pidgin: saved.data.pidgin }
              : null,
          };
        },
      }),
    ),
  },
});
