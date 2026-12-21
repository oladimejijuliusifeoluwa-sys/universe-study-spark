// The website's way to data: the same signed-in operations the phone app calls, under /api/public.
// Call these from components and event handlers, never from a route loader.
import type { z } from "zod/v4";

import { supabase } from "@/integrations/supabase/client";
import type * as S from "@/lib/api-schemas/universe";

export type Profile = z.output<typeof S.Profile>;
export type Course = z.output<typeof S.Course>;
export type Material = z.output<typeof S.Material>;
export type Explanation = z.output<typeof S.Explanation>;
export type Post = z.output<typeof S.Post>;
export type Comment = z.output<typeof S.Comment>;
export type Leader = z.output<typeof S.Leader>;
export type Attempt = z.output<typeof S.Attempt>;
export type TestQuestion = z.output<typeof S.TestQuestion>;
export type OptionKey = z.output<typeof S.OptionKey>;
export type Faculty = z.output<typeof S.Faculty>;
export type Level = z.output<typeof S.Level>;

export const SCHOOLS = ["FUTA", "OAU", "UNILORIN", "UNILAG", "UI"] as const;
export const FACULTIES: Faculty[] = ["Health Sciences", "Engineering", "Arts"];
export const LEVELS: Level[] = [100, 200];
export const OPTION_KEYS: OptionKey[] = ["A", "B", "C", "D"];
export const TEST_MINUTES = 20;
export const MAX_PDF_BYTES = 10 * 1024 * 1024;

export interface MaterialDetail extends Material {
  pdfUrl: string | null;
  text: string;
  wordCount: number;
  explanation: Explanation | null;
}
export interface TestPaper {
  testId: string;
  questions: TestQuestion[];
  warning: string | null;
}
export interface ReviewItem extends TestQuestion {
  chosen: OptionKey | null;
  correctAnswer: OptionKey;
  explanation: string;
}
export interface TestResult {
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  review: ReviewItem[];
}
export interface HomeData {
  courses: Course[];
  trending: Material[];
  leaderboard: Leader[];
  feed: Post[];
}
export interface ProfileOverview {
  profile: Profile;
  uploadsCount: number;
  rankInSchool: number;
  uploads: Material[];
  attempts: Attempt[];
}
export type FeedFilter = "school" | "all" | "course";
export type ProfileFields = { name: string; school: string; faculty: Faculty; level: Level };

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number) {
    super(`Request failed with status ${status}`);
    this.name = "ApiError";
    this.status = status;
  }
}

// The website is always served together with the newest operations, so it asks for their newest shape.
const NEWEST = "1000000";

async function call<T>(method: "GET" | "POST" | "PUT" | "DELETE", path: string, input?: Record<string, unknown>): Promise<T> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  const headers: Record<string, string> = { "API-Version": NEWEST };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  let url = `/api/public${path}`;
  const init: RequestInit = { method, headers };
  if (input && (method === "GET" || method === "DELETE")) {
    url += `?input=${encodeURIComponent(JSON.stringify(input))}`;
  } else if (input) {
    headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(input);
  }
  const response = await fetch(url, init);
  if (!response.ok) throw new ApiError(response.status);
  return (await response.json()) as T;
}

const id = (value: string) => encodeURIComponent(value);

export const api = {
  me: () => call<{ profile: Profile | null }>("GET", "/me"),
  saveProfile: (fields: ProfileFields) => call<Profile>("PUT", "/me", fields),
  deleteAccount: () => call<{ deleted: boolean }>("DELETE", "/me"),
  home: () => call<HomeData>("GET", "/home"),
  courses: (where: { faculty?: Faculty; level?: Level } = {}) => call<{ courses: Course[] }>("GET", "/courses", where),
  course: (courseId: string) => call<{ course: Course; materials: Material[] }>("GET", `/courses/${id(courseId)}`),
  material: (materialId: string) => call<MaterialDetail>("GET", `/materials/${id(materialId)}`),
  explain: (materialId: string) => call<Explanation>("POST", `/material-explain/${id(materialId)}`),
  startTest: (materialId: string) => call<TestPaper>("POST", `/material-tests/${id(materialId)}`),
  submitTest: (testId: string, answers: (OptionKey | null)[]) =>
    call<TestResult>("POST", `/test-submit/${id(testId)}`, { answers }),
  upload: async (input: { courseId: string; title: string; file: File }): Promise<{ id: string }> => {
    const { path, token } = await call<{ path: string; token: string }>("POST", "/material-upload");
    const sent = await supabase.storage
      .from("materials")
      .uploadToSignedUrl(path, token, input.file, { contentType: "application/pdf" });
    if (sent.error) throw sent.error;
    return call<{ id: string }>("POST", "/materials", { courseId: input.courseId, title: input.title, path });
  },
  posts: (filter: FeedFilter, courseId: string | null) =>
    call<{ posts: Post[] }>("GET", "/posts", { filter, ...(courseId ? { courseId } : {}) }),
  createPost: (content: string, courseId: string | null) => call<Post>("POST", "/posts", { content, courseId }),
  toggleLike: (postId: string) => call<{ liked: boolean; likes: number }>("POST", `/post-like/${id(postId)}`),
  post: (postId: string) => call<{ post: Post; comments: Comment[] }>("GET", `/posts/${id(postId)}`),
  addComment: (postId: string, content: string) => call<Comment>("POST", `/post-comments/${id(postId)}`, { content }),
  profile: () => call<ProfileOverview>("GET", "/profile"),
};

/** What to tell the student when an AI step fails, in plain words. */
export function aiFailureMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    if (error.status === 422) return "This PDF has too little text the AI can read. It may be a scanned picture. Upload a typed note.";
    if (error.status === 402) return "The AI is not available right now because its credits have run out.";
    if (error.status === 429) return "The AI is busy. Please try again in a minute.";
    if (error.status === 409) return "This test was already submitted.";
  }
  return fallback;
}
