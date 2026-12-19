import { z } from "zod/v4";

export const Faculty = z.enum(["Health Sciences", "Engineering", "Arts"]);
export const Level = z.union([z.literal(100), z.literal(200)]);
export const OptionKey = z.enum(["A", "B", "C", "D"]);
const When = z.iso.datetime({ offset: true });

export const Profile = z.object({
  id: z.uuid(),
  name: z.string(),
  school: z.string(),
  faculty: z.string(),
  level: z.number(),
  avatarUrl: z.string().nullable(),
  totalScore: z.number(),
});

export const Course = z.object({
  id: z.uuid(),
  faculty: z.string(),
  level: z.number(),
  code: z.string(),
  title: z.string(),
  pdfCount: z.number(),
  avgScore: z.number().nullable(),
});

export const Material = z.object({
  id: z.uuid(),
  courseId: z.uuid(),
  courseCode: z.string(),
  courseTitle: z.string(),
  title: z.string(),
  uploaderName: z.string(),
  school: z.string(),
  createdAt: When,
  attempts: z.number(),
});

export const Explanation = z.object({
  summary: z.string(),
  keyPoints: z.array(z.string()),
  terms: z.array(z.object({ term: z.string(), meaning: z.string(), example: z.string() })),
  pidgin: z.array(z.string()),
});

export const Post = z.object({
  id: z.uuid(),
  userName: z.string(),
  avatarUrl: z.string().nullable(),
  school: z.string(),
  level: z.number(),
  content: z.string(),
  courseCode: z.string().nullable(),
  likes: z.number(),
  liked: z.boolean(),
  commentCount: z.number(),
  createdAt: When,
});

export const Comment = z.object({
  id: z.uuid(),
  userName: z.string(),
  avatarUrl: z.string().nullable(),
  school: z.string(),
  level: z.number(),
  content: z.string(),
  createdAt: When,
});

export const Leader = z.object({
  id: z.uuid(),
  name: z.string(),
  school: z.string(),
  level: z.number(),
  totalScore: z.number(),
});

export const Attempt = z.object({
  id: z.uuid(),
  materialId: z.uuid(),
  materialTitle: z.string(),
  courseCode: z.string(),
  score: z.number(),
  total: z.number(),
  createdAt: When,
});

export const TestQuestion = z.object({
  question: z.string(),
  options: z.object({ A: z.string(), B: z.string(), C: z.string(), D: z.string() }),
});
