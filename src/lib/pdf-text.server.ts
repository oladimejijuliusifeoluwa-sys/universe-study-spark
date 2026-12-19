import { extractText, getDocumentProxy } from "unpdf";

export const MAX_TEXT_CHARS = 80_000;

/** The readable text of a PDF, tidied and capped so one note cannot fill the server's memory. */
export async function readPdfText(bytes: Uint8Array): Promise<string> {
  const pdf = await getDocumentProxy(bytes);
  const { text } = await extractText(pdf, { mergePages: true });
  return text
    .replace(/\u0000/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, MAX_TEXT_CHARS);
}
