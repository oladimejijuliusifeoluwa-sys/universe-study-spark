// Queries the phone's operations share. A student's own rows are read as that student, under row-level security.
// Other students' names, comments and files are closed to direct reads, so those come through serverDb().
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

import { apiError } from "./api-route";

type Db = SupabaseClient<Database>;

/**
 * The privileged client, for reads that include other students' names, comments or files.
 * Call it only inside an operation, where the caller's sign-in is already verified, and return only what the screen shows.
 */
export async function serverDb(): Promise<Db> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

const MATERIAL_COLS =
  "id, course_id, title, school, created_at, attempts_count, courses!materials_course_id_fkey(code, title), profiles!materials_uploaded_by_fkey(name)" as const;

export interface MaterialOut {
  id: string;
  courseId: string;
  courseCode: string;
  courseTitle: string;
  title: string;
  uploaderName: string;
  school: string;
  createdAt: string;
  attempts: number;
}

export async function listMaterials(
  where: { courseId?: string; uploadedBy?: string; trending?: boolean; limit: number },
): Promise<MaterialOut[]> {
  let query = (await serverDb()).from("materials").select(MATERIAL_COLS);
  if (where.courseId) query = query.eq("course_id", where.courseId);
  if (where.uploadedBy) query = query.eq("uploaded_by", where.uploadedBy);
  if (where.trending) query = query.order("attempts_count", { ascending: false });
  const { data, error } = await query.order("created_at", { ascending: false }).order("id").limit(where.limit);
  if (error) throw error;
  return data.map((row) => ({
    id: row.id,
    courseId: row.course_id,
    courseCode: row.courses?.code ?? "",
    courseTitle: row.courses?.title ?? "",
    title: row.title,
    uploaderName: row.profiles?.name ?? "Student",
    school: row.school,
    createdAt: new Date(row.created_at).toISOString(),
    attempts: row.attempts_count,
  }));
}

export interface CourseOut {
  id: string;
  faculty: string;
  level: number;
  code: string;
  title: string;
  pdfCount: number;
  avgScore: number | null;
}

export async function listCoursesWithStats(
  supabase: Db,
  where: { faculty?: string; level?: number; id?: string },
): Promise<CourseOut[]> {
  let query = supabase.from("courses").select("id, faculty, level, code, title");
  if (where.faculty) query = query.eq("faculty", where.faculty);
  if (where.level) query = query.eq("level", where.level);
  if (where.id) query = query.eq("id", where.id);
  const [courses, stats] = await Promise.all([
    query.order("code"),
    supabase.from("course_stats").select("course_id, pdf_count, score_sum, total_sum"),
  ]);
  if (courses.error) throw courses.error;
  if (stats.error) throw stats.error;
  const byCourse = new Map(stats.data.map((s) => [s.course_id, s]));
  return courses.data.map((c) => {
    const s = byCourse.get(c.id);
    const total = s?.total_sum ?? 0;
    return {
      id: c.id,
      faculty: c.faculty,
      level: c.level,
      code: c.code,
      title: c.title,
      pdfCount: s?.pdf_count ?? 0,
      avgScore: total > 0 ? Math.round(((s?.score_sum ?? 0) / total) * 100) : null,
    };
  });
}

const POST_COLS =
  "id, content, likes, created_at, school, profiles!posts_user_id_fkey(name, avatar_url, level), courses!posts_course_id_fkey(code), comments(count)" as const;

export interface PostOut {
  id: string;
  userName: string;
  avatarUrl: string | null;
  school: string;
  level: number;
  content: string;
  courseCode: string | null;
  likes: number;
  liked: boolean;
  commentCount: number;
  createdAt: string;
}

export async function listPostRows(
  supabase: Db,
  where: { school?: string; courseId?: string; id?: string; limit: number },
): Promise<PostOut[]> {
  let query = (await serverDb()).from("posts").select(POST_COLS);
  if (where.school) query = query.eq("school", where.school);
  if (where.courseId) query = query.eq("course_id", where.courseId);
  if (where.id) query = query.eq("id", where.id);
  const { data, error } = await query.order("created_at", { ascending: false }).order("id").limit(where.limit);
  if (error) throw error;
  const ids = data.map((p) => p.id);
  const liked = new Set<string>();
  if (ids.length > 0) {
    // Row-level security returns only the caller's own likes.
    const likes = await supabase.from("post_likes").select("post_id").in("post_id", ids);
    if (likes.error) throw likes.error;
    for (const l of likes.data) liked.add(l.post_id);
  }
  return data.map((p) => ({
    id: p.id,
    userName: p.profiles?.name ?? "Student",
    avatarUrl: p.profiles?.avatar_url ?? null,
    school: p.school,
    level: p.profiles?.level ?? 100,
    content: p.content,
    courseCode: p.courses?.code ?? null,
    likes: p.likes,
    liked: liked.has(p.id),
    commentCount: p.comments[0]?.count ?? 0,
    createdAt: new Date(p.created_at).toISOString(),
  }));
}

export interface ProfileOut {
  id: string;
  name: string;
  school: string;
  faculty: string;
  level: number;
  avatarUrl: string | null;
  totalScore: number;
}

export async function findProfile(supabase: Db, userId: string): Promise<ProfileOut | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, name, school, faculty, level, avatar_url, total_score")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    id: data.id,
    name: data.name,
    school: data.school,
    faculty: data.faculty,
    level: data.level,
    avatarUrl: data.avatar_url,
    totalScore: data.total_score,
  };
}

export async function requireProfile(supabase: Db, userId: string): Promise<ProfileOut> {
  const profile = await findProfile(supabase, userId);
  if (!profile) throw apiError(409, "Finish your profile first");
  return profile;
}

/** Turns an AI failure into an answer the phone can explain; anything unexpected stays a server error. */
export async function aiFailure(error: unknown): Promise<never> {
  const { GatewayError, PaymentRequiredError, RateLimitError } = await import("@lovable.dev/ai-gateway");
  if (error instanceof PaymentRequiredError) throw apiError(402, "AI credits have run out");
  if (error instanceof RateLimitError) throw apiError(429, "The AI is busy, try again in a minute");
  if (error instanceof GatewayError) {
    console.error("AI gateway error", error.code, error.httpStatus, error.ids);
    throw apiError(502, "The AI could not finish");
  }
  console.error("AI output error", error);
  throw apiError(502, "The AI could not finish");
}
