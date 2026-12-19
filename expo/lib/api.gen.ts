// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface AddCommentInput {
  id: string;
  content: string;
}
export interface AddCommentOutput {
  id: string;
  userName: string;
  avatarUrl: string | null;
  school: string;
  level: number;
  content: string;
  createdAt: string;
}
export function addComment(input: AddCommentInput): Promise<AddCommentOutput> {
  const { id, ...rest } = input;
  return api.post<AddCommentOutput>(`/api/public/post-comments/${encodeURIComponent(String(id))}`, rest);
}

export interface CreateMaterialInput {
  courseId: string;
  title: string;
  path: string;
}
export interface CreateMaterialOutput {
  id: string;
}
export function createMaterial(input: CreateMaterialInput): Promise<CreateMaterialOutput> {
  return api.post<CreateMaterialOutput>(`/api/public/materials`, input);
}

export interface CreateMaterialUploadOutput {
  path: string;
  token: string;
}
export function createMaterialUpload(): Promise<CreateMaterialUploadOutput> {
  return api.post<CreateMaterialUploadOutput>(`/api/public/material-upload`);
}

export interface CreatePostInput {
  content: string;
  courseId: string | null;
}
export interface CreatePostOutput {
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
export function createPost(input: CreatePostInput): Promise<CreatePostOutput> {
  return api.post<CreatePostOutput>(`/api/public/posts`, input);
}

export interface DeleteAccountOutput {
  deleted: boolean;
}
export function deleteAccount(): Promise<DeleteAccountOutput> {
  return api.delete<DeleteAccountOutput>(`/api/public/me`);
}

export interface ExplainMaterialInput {
  id: string;
}
export interface ExplainMaterialOutput {
  summary: string;
  keyPoints: string[];
  terms: {
    term: string;
    meaning: string;
    example: string;
  }[];
  pidgin: string[];
}
export function explainMaterial(input: ExplainMaterialInput): Promise<ExplainMaterialOutput> {
  const { id, ...rest } = input;
  return api.post<ExplainMaterialOutput>(`/api/public/material-explain/${encodeURIComponent(String(id))}`, rest);
}

export interface GetCourseInput {
  id: string;
}
export interface GetCourseOutput {
  course: {
    id: string;
    faculty: string;
    level: number;
    code: string;
    title: string;
    pdfCount: number;
    avgScore: number | null;
  };
  materials: {
    id: string;
    courseId: string;
    courseCode: string;
    courseTitle: string;
    title: string;
    uploaderName: string;
    school: string;
    createdAt: string;
    attempts: number;
  }[];
}
export function getCourse(input: GetCourseInput): Promise<GetCourseOutput> {
  const { id, ...rest } = input;
  return api.get<GetCourseOutput>(`/api/public/courses/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface GetHomeOutput {
  courses: {
    id: string;
    faculty: string;
    level: number;
    code: string;
    title: string;
    pdfCount: number;
    avgScore: number | null;
  }[];
  trending: {
    id: string;
    courseId: string;
    courseCode: string;
    courseTitle: string;
    title: string;
    uploaderName: string;
    school: string;
    createdAt: string;
    attempts: number;
  }[];
  leaderboard: {
    id: string;
    name: string;
    school: string;
    level: number;
    totalScore: number;
  }[];
  feed: {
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
  }[];
}
export function getHome(): Promise<GetHomeOutput> {
  return api.get<GetHomeOutput>(`/api/public/home`);
}

export interface GetLinksOutput {
  emailConfirmedUrl: string;
  resetPasswordUrl: string;
}
export function getLinks(): Promise<GetLinksOutput> {
  return api.get<GetLinksOutput>(`/api/public/links`);
}

export interface GetMaterialInput {
  id: string;
}
export interface GetMaterialOutput {
  id: string;
  courseId: string;
  courseCode: string;
  courseTitle: string;
  title: string;
  uploaderName: string;
  school: string;
  createdAt: string;
  attempts: number;
  pdfUrl: string | null;
  text: string;
  wordCount: number;
  explanation: {
    summary: string;
    keyPoints: string[];
    terms: {
      term: string;
      meaning: string;
      example: string;
    }[];
    pidgin: string[];
  } | null;
}
export function getMaterial(input: GetMaterialInput): Promise<GetMaterialOutput> {
  const { id, ...rest } = input;
  return api.get<GetMaterialOutput>(`/api/public/materials/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface GetMeOutput {
  profile: {
    id: string;
    name: string;
    school: string;
    faculty: string;
    level: number;
    avatarUrl: string | null;
    totalScore: number;
  } | null;
}
export function getMe(): Promise<GetMeOutput> {
  return api.get<GetMeOutput>(`/api/public/me`);
}

export interface GetPostInput {
  id: string;
}
export interface GetPostOutput {
  post: {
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
  };
  comments: {
    id: string;
    userName: string;
    avatarUrl: string | null;
    school: string;
    level: number;
    content: string;
    createdAt: string;
  }[];
}
export function getPost(input: GetPostInput): Promise<GetPostOutput> {
  const { id, ...rest } = input;
  return api.get<GetPostOutput>(`/api/public/posts/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface GetProfileOverviewOutput {
  profile: {
    id: string;
    name: string;
    school: string;
    faculty: string;
    level: number;
    avatarUrl: string | null;
    totalScore: number;
  };
  uploadsCount: number;
  rankInSchool: number;
  uploads: {
    id: string;
    courseId: string;
    courseCode: string;
    courseTitle: string;
    title: string;
    uploaderName: string;
    school: string;
    createdAt: string;
    attempts: number;
  }[];
  attempts: {
    id: string;
    materialId: string;
    materialTitle: string;
    courseCode: string;
    score: number;
    total: number;
    createdAt: string;
  }[];
}
export function getProfileOverview(): Promise<GetProfileOverviewOutput> {
  return api.get<GetProfileOverviewOutput>(`/api/public/profile`);
}

export interface ListCoursesInput {
  faculty?: "Health Sciences" | "Engineering" | "Arts";
  level?: 100 | 200;
}
export interface ListCoursesOutput {
  courses: {
    id: string;
    faculty: string;
    level: number;
    code: string;
    title: string;
    pdfCount: number;
    avgScore: number | null;
  }[];
}
export function listCourses(input: ListCoursesInput = {}): Promise<ListCoursesOutput> {
  return api.get<ListCoursesOutput>(`/api/public/courses` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface ListPostsInput {
  filter: "school" | "all" | "course";
  courseId?: string;
}
export interface ListPostsOutput {
  posts: {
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
  }[];
}
export function listPosts(input: ListPostsInput): Promise<ListPostsOutput> {
  return api.get<ListPostsOutput>(`/api/public/posts` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface SaveProfileInput {
  name: string;
  school: string;
  faculty: "Health Sciences" | "Engineering" | "Arts";
  level: 100 | 200;
}
export interface SaveProfileOutput {
  id: string;
  name: string;
  school: string;
  faculty: string;
  level: number;
  avatarUrl: string | null;
  totalScore: number;
}
export function saveProfile(input: SaveProfileInput): Promise<SaveProfileOutput> {
  return api.put<SaveProfileOutput>(`/api/public/me`, input);
}

export interface StartCbtTestInput {
  id: string;
}
export interface StartCbtTestOutput {
  testId: string;
  questions: {
    question: string;
    options: {
      A: string;
      B: string;
      C: string;
      D: string;
    };
  }[];
  warning: string | null;
}
export function startCbtTest(input: StartCbtTestInput): Promise<StartCbtTestOutput> {
  const { id, ...rest } = input;
  return api.post<StartCbtTestOutput>(`/api/public/material-tests/${encodeURIComponent(String(id))}`, rest);
}

export interface SubmitCbtTestInput {
  id: string;
  /**
   * @maxItems 40
   */
  answers: (("A" | "B" | "C" | "D") | null)[];
}
export interface SubmitCbtTestOutput {
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  review: {
    question: string;
    options: {
      A: string;
      B: string;
      C: string;
      D: string;
    };
    chosen: ("A" | "B" | "C" | "D" | "__unknown__") | null;
    correctAnswer: "A" | "B" | "C" | "D" | "__unknown__";
    explanation: string;
  }[];
}
export function submitCbtTest(input: SubmitCbtTestInput): Promise<SubmitCbtTestOutput> {
  const { id, ...rest } = input;
  return api.post<SubmitCbtTestOutput>(`/api/public/test-submit/${encodeURIComponent(String(id))}`, rest).then((data) => _knownEnums(data, {"props":{"review":{"items":{"props":{"chosen":{"anyOf":{"string":{"enum":["A","B","C","D"]}}},"correctAnswer":{"enum":["A","B","C","D"]}}}}}}) as SubmitCbtTestOutput);
}

export interface TogglePostLikeInput {
  id: string;
}
export interface TogglePostLikeOutput {
  liked: boolean;
  likes: number;
}
export function togglePostLike(input: TogglePostLikeInput): Promise<TogglePostLikeOutput> {
  const { id, ...rest } = input;
  return api.post<TogglePostLikeOutput>(`/api/public/post-like/${encodeURIComponent(String(id))}`, rest);
}
