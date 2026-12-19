// Sample data for the first look at the app; the real backend replaces every function here.
import type {
  Attempt, Comment, Course, Explanation, Faculty, FeedFilter, HomeData, Leader, Level, Material, MaterialDetail,
  OptionKey, Post, ProfileData, ReviewItem, TestPaper, TestResult,
} from "./types";
import type { PickedPdf } from "./pickPdf";

const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();
const wait = <T,>(value: T, ms = 250) => new Promise<T>((r) => setTimeout(() => r(value), ms));

const c = (id: string, faculty: Faculty, level: Level, code: string, title: string, pdf_count: number, avg_score: number | null): Course =>
  ({ id, faculty, level, code, title, pdf_count, avg_score });

const courses: Course[] = [
  c("ana101", "Health Sciences", 100, "ANA 101", "Anatomy", 3, 68),
  c("phs101", "Health Sciences", 100, "PHS 101", "Physiology", 2, 61),
  c("bch101", "Health Sciences", 100, "BCH 101", "Biochemistry", 1, 55),
  c("nur101", "Health Sciences", 100, "NUR 101", "Nursing Fundamentals", 0, null),
  c("mic201", "Health Sciences", 200, "MIC 201", "Microbiology", 1, 72),
  c("mth101", "Engineering", 100, "MTH 101", "General Maths", 2, 58),
  c("phy101", "Engineering", 100, "PHY 101", "General Physics", 1, 49),
  c("chm101", "Engineering", 100, "CHM 101", "General Chemistry", 0, null),
  c("geg101", "Engineering", 100, "GEG 101", "Technical Drawing", 0, null),
  c("csc101", "Engineering", 100, "CSC 101", "Intro to Computing", 1, 77),
  c("gst101", "Arts", 100, "GST 101", "Use of English", 1, 70),
  c("gst102", "Arts", 100, "GST 102", "Logic & Philosophy", 0, null),
  c("his101", "Arts", 100, "HIS 101", "Nigerian History", 1, 64),
  c("lit101", "Arts", 100, "LIT 101", "Intro to Literature", 0, null),
];

const m = (id: string, course_id: string, title: string, uploader_name: string, school: string, h: number, attempts: number): Material => {
  const course = courses.find((x) => x.id === course_id)!;
  return { id, course_id, course_code: course.code, course_title: course.title, title, uploader_name, school, created_at: hoursAgo(h), attempts };
};

const materials: Material[] = [
  m("m1", "ana101", "The Skeletal System: Bones of the Upper Limb", "Chidinma Okafor", "FUTA", 5, 41),
  m("m2", "phs101", "Cell Membrane and Transport", "Ibrahim Lawal", "OAU", 20, 33),
  m("m3", "ana101", "Introduction to Anatomical Terms", "Tolu Adebayo", "FUTA", 50, 27),
  m("m4", "bch101", "Carbohydrates: Structure and Classes", "Funke Balogun", "UNILAG", 70, 18),
  m("m5", "ana101", "Joints and Their Movements", "Emeka Nwosu", "UI", 120, 12),
  m("m6", "phs101", "Blood and Body Fluids", "Tolu Adebayo", "FUTA", 200, 9),
  m("m7", "mic201", "Bacteria: Shapes and Staining", "Aisha Bello", "UNILORIN", 90, 15),
];

const leaderboard: Leader[] = [
  ["Chidinma Okafor", "FUTA", 100, 214], ["Ibrahim Lawal", "OAU", 200, 198], ["Funke Balogun", "UNILAG", 100, 176],
  ["Emeka Nwosu", "UI", 100, 151], ["Aisha Bello", "UNILORIN", 200, 133], ["Seyi Ogunleye", "FUTA", 200, 120],
  ["Ngozi Eze", "OAU", 100, 104], ["Tolu Adebayo", "FUTA", 100, 86], ["Kunle Ajayi", "UNILAG", 200, 71],
  ["Blessing Udo", "UI", 100, 58],
].map(([name, school, level, total_score], i) => ({ id: `l${i}`, name, school, level, total_score }) as Leader);

let posts: Post[] = [
  { id: "p1", user_name: "Seyi Ogunleye", avatar_url: null, school: "FUTA", level: 200, content: "Who understands the brachial plexus in ANA 101? Test is on Friday and my head is hot.", course_code: "ANA 101", likes: 12, liked: false, comment_count: 2, created_at: hoursAgo(1) },
  { id: "p2", user_name: "Ngozi Eze", avatar_url: null, school: "OAU", level: 100, content: "Just scored 18/20 on the Cell Membrane CBT. The AI explanation in Pidgin really helped.", course_code: "PHS 101", likes: 31, liked: true, comment_count: 1, created_at: hoursAgo(4) },
  { id: "p3", user_name: "Chidinma Okafor", avatar_url: null, school: "FUTA", level: 100, content: "I uploaded my note on the upper limb bones. Try the test and tell me your score.", course_code: "ANA 101", likes: 9, liked: false, comment_count: 0, created_at: hoursAgo(9) },
  { id: "p4", user_name: "Kunle Ajayi", avatar_url: null, school: "UNILAG", level: 200, content: "Anybody get past questions for MTH 101? Abeg share.", course_code: "MTH 101", likes: 4, liked: false, comment_count: 0, created_at: hoursAgo(26) },
];

const comments: Record<string, Comment[]> = {
  p1: [
    { id: "c1", user_name: "Chidinma Okafor", avatar_url: null, school: "FUTA", level: 100, content: "Remember it as roots, trunks, divisions, cords, branches. Read my note on it.", created_at: hoursAgo(0.8) },
    { id: "c2", user_name: "Emeka Nwosu", avatar_url: null, school: "UI", level: 100, content: "Draw it five times. It will stick.", created_at: hoursAgo(0.4) },
  ],
  p2: [{ id: "c3", user_name: "Tolu Adebayo", avatar_url: null, school: "FUTA", level: 100, content: "Congrats! I am trying it tonight.", created_at: hoursAgo(3) }],
};

const sampleText = `The upper limb has 32 bones on each side. The clavicle and scapula form the shoulder girdle. The humerus is the single bone of the arm. The radius and ulna are the bones of the forearm; the radius is on the thumb side. The wrist has eight carpal bones arranged in two rows. The palm has five metacarpals and the fingers have fourteen phalanges.\n\nThe head of the humerus fits into the glenoid cavity of the scapula to form the shoulder joint, a ball and socket joint. The surgical neck of the humerus is a common site of fracture.`;

const sampleExplanation: Explanation = {
  summary: "Your arm and hand are built from 32 bones. Two bones hold the shoulder in place: the collar bone (clavicle) and the shoulder blade (scapula). The upper arm has one long bone called the humerus. The forearm has two bones, the radius and the ulna. The radius is on the same side as your thumb. The wrist has eight small bones, the palm has five, and the fingers have fourteen.",
  key_points: [
    "Each upper limb has 32 bones.",
    "Clavicle and scapula form the shoulder girdle.",
    "The radius is on the thumb side of the forearm.",
    "There are 8 carpals, 5 metacarpals and 14 phalanges.",
    "The surgical neck of the humerus breaks easily.",
  ],
  terms: [
    { term: "Clavicle", meaning: "The collar bone at the front of the shoulder.", example: "You can feel your clavicle below your neck." },
    { term: "Scapula", meaning: "The flat shoulder blade at the back.", example: "The scapula moves when you raise your arm." },
    { term: "Glenoid cavity", meaning: "A shallow socket on the scapula.", example: "The head of the humerus sits in the glenoid cavity." },
    { term: "Carpals", meaning: "The eight small bones of the wrist.", example: "Carpals let your wrist bend." },
  ],
  pidgin: [
    "Your hand get 32 bones, no be small thing o.",
    "Clavicle and scapula na dem dey hold shoulder.",
    "Humerus na the one big bone for upper arm.",
    "Radius dey thumb side, ulna dey the other side.",
    "Wrist get 8, palm get 5, finger get 14. Cram am!",
  ],
};

const bank: { q: string; o: [string, string, string, string]; a: OptionKey; e: string }[] = [
  { q: "How many bones are in each upper limb?", o: ["30", "32", "34", "28"], a: "B", e: "The note says the upper limb has 32 bones on each side." },
  { q: "Which bones form the shoulder girdle?", o: ["Clavicle and scapula", "Radius and ulna", "Humerus and radius", "Carpals and metacarpals"], a: "A", e: "The note says the clavicle and scapula form the shoulder girdle." },
  { q: "Which of the following is TRUE about the radius?", o: ["It is in the arm", "It is on the little finger side", "It is on the thumb side", "It is a carpal bone"], a: "C", e: "The note says the radius is on the thumb side of the forearm." },
  { q: "How many carpal bones are in the wrist?", o: ["Five", "Fourteen", "Seven", "Eight"], a: "D", e: "The note says the wrist has eight carpal bones in two rows." },
  { q: "The shoulder joint is what type of joint?", o: ["Hinge", "Ball and socket", "Pivot", "Gliding"], a: "B", e: "The note calls the shoulder joint a ball and socket joint." },
  { q: "A common site of fracture of the humerus is the:", o: ["Surgical neck", "Head", "Glenoid cavity", "Shaft only"], a: "A", e: "The note says the surgical neck is a common site of fracture." },
];

let attempts: Attempt[] = [
  { id: "a1", material_id: "m2", material_title: "Cell Membrane and Transport", course_code: "PHS 101", score: 16, total: 20, created_at: hoursAgo(22) },
  { id: "a2", material_id: "m1", material_title: "The Skeletal System: Bones of the Upper Limb", course_code: "ANA 101", score: 14, total: 20, created_at: hoursAgo(70) },
  { id: "a3", material_id: "m4", material_title: "Carbohydrates: Structure and Classes", course_code: "BCH 101", score: 9, total: 20, created_at: hoursAgo(160) },
];

const explained = new Set<string>();

export const store = {
  home: (faculty: Faculty, level: Level): Promise<HomeData> =>
    wait({
      courses: courses.filter((x) => x.faculty === faculty && x.level === level),
      trending: [...materials].sort((a, b) => b.attempts - a.attempts).slice(0, 4),
      leaderboard,
      feed: posts.slice(0, 2),
    }),
  courses: (faculty: Faculty, level: Level): Promise<Course[]> => wait(courses.filter((x) => x.faculty === faculty && x.level === level)),
  allCourses: (): Promise<Course[]> => wait(courses),
  course: (id: string): Promise<{ course: Course; materials: Material[] }> => {
    const course = courses.find((x) => x.id === id);
    if (!course) return Promise.reject(new Error("missing"));
    return wait({ course, materials: materials.filter((x) => x.course_id === id) });
  },
  material: (id: string): Promise<MaterialDetail> => {
    const mat = materials.find((x) => x.id === id);
    if (!mat) return Promise.reject(new Error("missing"));
    return wait({ ...mat, pdf_url: null, text: sampleText, explanation: explained.has(id) ? sampleExplanation : null });
  },
  explain: (id: string): Promise<Explanation> => {
    explained.add(id);
    return wait(sampleExplanation, 1800);
  },
  startTest: (_materialId: string): Promise<TestPaper> =>
    wait(
      {
        test_id: `t${Date.now()}`,
        questions: bank.map((b) => ({ question: b.q, options: { A: b.o[0], B: b.o[1], C: b.o[2], D: b.o[3] } })),
        warning: null,
      },
      1800,
    ),
  submitTest: (materialId: string, _testId: string, answers: (OptionKey | null)[]): Promise<TestResult> => {
    const review: ReviewItem[] = bank.map((b, i) => ({
      question: b.q,
      options: { A: b.o[0], B: b.o[1], C: b.o[2], D: b.o[3] },
      chosen: answers[i] ?? null,
      correct_answer: b.a,
      explanation: b.e,
    }));
    const score = review.filter((r) => r.chosen === r.correct_answer).length;
    const mat = materials.find((x) => x.id === materialId);
    attempts = [
      { id: `a${Date.now()}`, material_id: materialId, material_title: mat?.title ?? "", course_code: mat?.course_code ?? "", score, total: review.length, created_at: new Date().toISOString() },
      ...attempts,
    ];
    const percent = Math.round((score / review.length) * 100);
    return wait({ score, total: review.length, percent, passed: percent >= 50, review });
  },
  posts: (filter: FeedFilter, school: string, courseCode: string | null): Promise<Post[]> =>
    wait(posts.filter((p) => (filter === "all" ? true : filter === "school" ? p.school === school : p.course_code === courseCode))),
  createPost: (content: string, course_code: string | null, me: { name: string; school: string; level: Level }): Promise<Post> => {
    const post: Post = { id: `p${Date.now()}`, user_name: me.name, avatar_url: null, school: me.school, level: me.level, content, course_code, likes: 0, liked: false, comment_count: 0, created_at: new Date().toISOString() };
    posts = [post, ...posts];
    return wait(post);
  },
  toggleLike: (id: string): Promise<void> => {
    posts = posts.map((p) => (p.id === id ? { ...p, liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1) } : p));
    return wait(undefined, 50);
  },
  post: (id: string): Promise<{ post: Post; comments: Comment[] }> => {
    const post = posts.find((p) => p.id === id);
    if (!post) return Promise.reject(new Error("missing"));
    return wait({ post, comments: comments[id] ?? [] });
  },
  addComment: (postId: string, content: string, me: { name: string; school: string; level: Level }): Promise<Comment> => {
    const comment: Comment = { id: `c${Date.now()}`, user_name: me.name, avatar_url: null, school: me.school, level: me.level, content, created_at: new Date().toISOString() };
    comments[postId] = [...(comments[postId] ?? []), comment];
    posts = posts.map((p) => (p.id === postId ? { ...p, comment_count: p.comment_count + 1 } : p));
    return wait(comment);
  },
  upload: (_input: { courseId: string; title: string; file: PickedPdf }): Promise<{ id: string }> => wait({ id: "m1" }, 1200),
  profile: (me: ProfileData["profile"]): Promise<ProfileData> =>
    wait({
      profile: me,
      uploads_count: materials.filter((x) => x.uploader_name === me.name).length,
      rank_in_school: 3,
      uploads: materials.filter((x) => x.uploader_name === me.name),
      attempts,
    }),
};
