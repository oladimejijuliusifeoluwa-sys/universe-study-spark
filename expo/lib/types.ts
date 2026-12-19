export type Faculty = "Health Sciences" | "Engineering" | "Arts";
export type Level = 100 | 200;
export type OptionKey = "A" | "B" | "C" | "D";

export const SCHOOLS = ["FUTA", "OAU", "UNILORIN", "UNILAG", "UI"] as const;
export const FACULTIES: Faculty[] = ["Health Sciences", "Engineering", "Arts"];
export const LEVELS: Level[] = [100, 200];
export const OPTION_KEYS: OptionKey[] = ["A", "B", "C", "D"];
export const TEST_MINUTES = 20;
export const PASS_PERCENT = 50;

export interface Profile {
  id: string;
  name: string;
  school: string;
  faculty: Faculty;
  level: Level;
  avatar_url: string | null;
  total_score: number;
}

export interface Course {
  id: string;
  faculty: Faculty;
  level: Level;
  code: string;
  title: string;
  pdf_count: number;
  /** Average CBT score as a percentage, or null when nobody has taken a test yet. */
  avg_score: number | null;
}

export interface Material {
  id: string;
  course_id: string;
  course_code: string;
  course_title: string;
  title: string;
  uploader_name: string;
  school: string;
  created_at: string;
  attempts: number;
}

export interface Term {
  term: string;
  meaning: string;
  example: string;
}

export interface Explanation {
  summary: string;
  key_points: string[];
  terms: Term[];
  pidgin: string[];
}

export interface MaterialDetail extends Material {
  pdf_url: string | null;
  text: string;
  explanation: Explanation | null;
}

export interface TestQuestion {
  question: string;
  options: Record<OptionKey, string>;
}

export interface TestPaper {
  test_id: string;
  questions: TestQuestion[];
  warning: string | null;
}

export interface ReviewItem extends TestQuestion {
  chosen: OptionKey | null;
  correct_answer: OptionKey;
  explanation: string;
}

export interface TestResult {
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  review: ReviewItem[];
}

export interface Leader {
  id: string;
  name: string;
  school: string;
  level: Level;
  total_score: number;
}

export interface Post {
  id: string;
  user_name: string;
  avatar_url: string | null;
  school: string;
  level: Level;
  content: string;
  course_code: string | null;
  likes: number;
  liked: boolean;
  comment_count: number;
  created_at: string;
}

export interface Comment {
  id: string;
  user_name: string;
  avatar_url: string | null;
  school: string;
  level: Level;
  content: string;
  created_at: string;
}

export interface Attempt {
  id: string;
  material_id: string;
  material_title: string;
  course_code: string;
  score: number;
  total: number;
  created_at: string;
}

export interface HomeData {
  courses: Course[];
  trending: Material[];
  leaderboard: Leader[];
  feed: Post[];
}

export interface ProfileData {
  profile: Profile;
  uploads_count: number;
  rank_in_school: number | null;
  uploads: Material[];
  attempts: Attempt[];
}

export type FeedFilter = "school" | "all" | "course";
