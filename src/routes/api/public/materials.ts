import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { countWords } from "@/lib/cbt";

const MAX_PDF_BYTES = 10 * 1024 * 1024;

export const Route = createFileRoute("/api/public/materials")({
  server: {
    handlers: apiHandlers(
      // Step 2 of an upload: reads the text out of the uploaded PDF and saves the note.
      apiPost({
        name: "createMaterial",
        input: z.object({
          courseId: z.uuid(),
          title: z.string().trim().min(1).max(120),
          path: z.string().max(200),
        }),
        output: z.object({ id: z.uuid() }),
        handler: async ({ input, supabase, userId }) => {
          if (!new RegExp(`^${userId}/[0-9a-f-]{36}\\.pdf$`).test(input.path)) throw apiError(400, "Unknown file");
          const file = await supabase.storage.from("materials").download(input.path);
          if (file.error) throw apiError(400, "The PDF did not finish uploading");
          const discard = () => supabase.storage.from("materials").remove([input.path]);
          if (file.data.size > MAX_PDF_BYTES) {
            await discard();
            throw apiError(413, "PDF is larger than 10 MB");
          }
          const bytes = new Uint8Array(await file.data.arrayBuffer());
          const isPdf = bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
          if (!isPdf) {
            await discard();
            throw apiError(422, "That file is not a PDF");
          }
          let text = "";
          try {
            const { readPdfText } = await import("@/lib/pdf-text.server");
            text = await readPdfText(bytes);
          } catch (error) {
            // A scanned or damaged PDF still uploads; it just has no text for the AI to read.
            console.error("PDF text extraction failed", error);
          }
          const { data, error } = await supabase
            .from("materials")
            .insert({
              course_id: input.courseId,
              title: input.title,
              pdf_path: input.path,
              extracted_text: text,
              word_count: countWords(text),
            })
            .select("id")
            .single();
          if (error) {
            await discard();
            throw error;
          }
          return { id: data.id };
        },
      }),
    ),
  },
});
