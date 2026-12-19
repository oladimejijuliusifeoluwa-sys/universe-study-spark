// Everything the screens read and write, through the app's server.
import { supabase } from "@/integrations/supabase/client";

import {
  addComment, ApiError, createMaterial, createMaterialUpload, createPost, explainMaterial, getCourse, getHome, getMaterial,
  getPost, getProfileOverview, listCourses, listPosts, startCbtTest, submitCbtTest, togglePostLike,
  type GetHomeOutput, type GetPostOutput,
} from "./api.gen";
import type { PickedPdf } from "./pickPdf";
import {
  type Comment, type Course, type Explanation, FACULTIES, type Faculty, type FeedFilter, type HomeData, type Level,
  type Material, type MaterialDetail, type OptionKey, type Post, type Profile, type ProfileData, type TestPaper, type TestResult,
} from "./types";

const faculty = (value: string): Faculty => FACULTIES.find((f) => f === value) ?? "Arts";
const level = (value: number): Level => (value === 200 ? 200 : 100);

type CourseIn = GetHomeOutput["courses"][number];
type MaterialIn = GetHomeOutput["trending"][number];
type PostIn = GetHomeOutput["feed"][number];
type CommentIn = GetPostOutput["comments"][number];
type ProfileIn = { id: string; name: string; school: string; faculty: string; level: number; avatarUrl: string | null; totalScore: number };

const toCourse = (c: CourseIn): Course => ({
  id: c.id, faculty: faculty(c.faculty), level: level(c.level), code: c.code, title: c.title, pdf_count: c.pdfCount, avg_score: c.avgScore,
});
const toMaterial = (m: MaterialIn): Material => ({
  id: m.id, course_id: m.courseId, course_code: m.courseCode, course_title: m.courseTitle, title: m.title,
  uploader_name: m.uploaderName, school: m.school, created_at: m.createdAt, attempts: m.attempts,
});
const toPost = (p: PostIn): Post => ({
  id: p.id, user_name: p.userName, avatar_url: p.avatarUrl, school: p.school, level: level(p.level), content: p.content,
  course_code: p.courseCode, likes: p.likes, liked: p.liked, comment_count: p.commentCount, created_at: p.createdAt,
});
const toComment = (c: CommentIn): Comment => ({
  id: c.id, user_name: c.userName, avatar_url: c.avatarUrl, school: c.school, level: level(c.level), content: c.content, created_at: c.createdAt,
});
export const toProfile = (p: ProfileIn): Profile => ({
  id: p.id, name: p.name, school: p.school, faculty: faculty(p.faculty), level: level(p.level), avatar_url: p.avatarUrl, total_score: p.totalScore,
});
const toExplanation = (e: { summary: string; keyPoints: string[]; terms: Explanation["terms"]; pidgin: string[] }): Explanation => ({
  summary: e.summary, key_points: e.keyPoints, terms: e.terms, pidgin: e.pidgin,
});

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

async function fileBytes(file: PickedPdf): Promise<ArrayBuffer> {
  const web = file.file as { arrayBuffer?: () => Promise<ArrayBuffer> } | undefined;
  if (web?.arrayBuffer) return web.arrayBuffer();
  const response = await fetch(file.uri);
  return response.arrayBuffer();
}

export const store = {
  home: async (): Promise<HomeData> => {
    const h = await getHome();
    return {
      courses: h.courses.map(toCourse),
      trending: h.trending.map(toMaterial),
      leaderboard: h.leaderboard.map((l) => ({ id: l.id, name: l.name, school: l.school, level: level(l.level), total_score: l.totalScore })),
      feed: h.feed.map(toPost),
    };
  },
  courses: async (f: Faculty, l: Level): Promise<Course[]> => (await listCourses({ faculty: f, level: l })).courses.map(toCourse),
  allCourses: async (): Promise<Course[]> => (await listCourses()).courses.map(toCourse),
  course: async (id: string): Promise<{ course: Course; materials: Material[] }> => {
    const c = await getCourse({ id });
    return { course: toCourse(c.course), materials: c.materials.map(toMaterial) };
  },
  material: async (id: string): Promise<MaterialDetail> => {
    const m = await getMaterial({ id });
    return { ...toMaterial(m), pdf_url: m.pdfUrl, text: m.text, explanation: m.explanation ? toExplanation(m.explanation) : null };
  },
  explain: async (id: string): Promise<Explanation> => toExplanation(await explainMaterial({ id })),
  startTest: async (materialId: string): Promise<TestPaper> => {
    const t = await startCbtTest({ id: materialId });
    return { test_id: t.testId, questions: t.questions, warning: t.warning };
  },
  submitTest: async (testId: string, answers: (OptionKey | null)[]): Promise<TestResult> => {
    const r = await submitCbtTest({ id: testId, answers });
    return {
      score: r.score,
      total: r.total,
      percent: r.percent,
      passed: r.passed,
      review: r.review.map((q) => ({
        question: q.question,
        options: q.options,
        // A letter this version of the app does not know is shown as not answered.
        chosen: q.chosen === "A" || q.chosen === "B" || q.chosen === "C" || q.chosen === "D" ? q.chosen : null,
        correct_answer: q.correctAnswer === "B" || q.correctAnswer === "C" || q.correctAnswer === "D" ? q.correctAnswer : "A",
        explanation: q.explanation,
      })),
    };
  },
  upload: async (input: { courseId: string; title: string; file: PickedPdf }): Promise<{ id: string }> => {
    const { path, token } = await createMaterialUpload();
    const bytes = await fileBytes(input.file);
    const sent = await supabase.storage.from("materials").uploadToSignedUrl(path, token, bytes, { contentType: "application/pdf" });
    if (sent.error) throw sent.error;
    return createMaterial({ courseId: input.courseId, title: input.title, path });
  },
  posts: async (filter: FeedFilter, courseId: string | null): Promise<Post[]> =>
    (await listPosts({ filter, ...(courseId ? { courseId } : {}) })).posts.map(toPost),
  createPost: async (content: string, courseId: string | null): Promise<Post> => toPost(await createPost({ content, courseId })),
  toggleLike: async (id: string): Promise<void> => {
    await togglePostLike({ id });
  },
  post: async (id: string): Promise<{ post: Post; comments: Comment[] }> => {
    const p = await getPost({ id });
    return { post: toPost(p.post), comments: p.comments.map(toComment) };
  },
  addComment: async (postId: string, content: string): Promise<Comment> => toComment(await addComment({ id: postId, content })),
  profile: async (): Promise<ProfileData> => {
    const p = await getProfileOverview();
    return {
      profile: toProfile(p.profile),
      uploads_count: p.uploadsCount,
      rank_in_school: p.rankInSchool,
      uploads: p.uploads.map(toMaterial),
      attempts: p.attempts.map((a) => ({
        id: a.id, material_id: a.materialId, material_title: a.materialTitle, course_code: a.courseCode, score: a.score, total: a.total, created_at: a.createdAt,
      })),
    };
  },
};
