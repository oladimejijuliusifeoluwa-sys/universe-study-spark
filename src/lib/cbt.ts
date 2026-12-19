// Rules for the CBT test. Pure functions, so they can be tested without the database or the AI.

export const OPTION_KEYS = ["A", "B", "C", "D"] as const;
export type OptionKey = (typeof OPTION_KEYS)[number];

export const FULL_TEST_QUESTIONS = 20;
export const SHORT_TEST_QUESTIONS = 10;
export const SHORT_PDF_WORDS = 300;
export const PASS_PERCENT = 50;
export const SHORT_PDF_WARNING = "PDF too short, upload longer note for full test";

export interface StoredQuestion {
  question: string;
  options: Record<OptionKey, string>;
  correct_answer: OptionKey;
  explanation: string;
  difficulty: "easy" | "medium" | "hard";
}

export function countWords(text: string): number {
  const words = text.trim().match(/\S+/g);
  return words ? words.length : 0;
}

/** 20 questions, or 10 when the PDF has fewer than 300 words. */
export function questionCountFor(wordCount: number): number {
  return wordCount < SHORT_PDF_WORDS ? SHORT_TEST_QUESTIONS : FULL_TEST_QUESTIONS;
}

/** 10 easy, 7 medium, 3 hard for a full test; the same shape halved for a short one. */
export function difficultyMix(count: number): { easy: number; medium: number; hard: number } {
  if (count === FULL_TEST_QUESTIONS) return { easy: 10, medium: 7, hard: 3 };
  const hard = Math.max(1, Math.round(count * 0.15));
  const easy = Math.round(count * 0.5);
  return { easy, medium: count - easy - hard, hard };
}

function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const a = out[i] as T;
    out[i] = out[j] as T;
    out[j] = a;
  }
  return out;
}

/**
 * Moves each question's correct option so the correct letters are spread evenly across A-D
 * (five each in a 20-question test), in a random order. The option texts are kept; only their letters change.
 */
export function balanceAnswers(questions: readonly StoredQuestion[], random: () => number = Math.random): StoredQuestion[] {
  const targets = shuffled(
    questions.map((_, i) => OPTION_KEYS[i % OPTION_KEYS.length] as OptionKey),
    random,
  );
  return questions.map((q, i) => {
    const target = targets[i] as OptionKey;
    const wrong = shuffled(
      OPTION_KEYS.filter((k) => k !== q.correct_answer).map((k) => q.options[k]),
      random,
    );
    const options = {} as Record<OptionKey, string>;
    for (const key of OPTION_KEYS) {
      options[key] = key === target ? q.options[q.correct_answer] : (wrong.shift() as string);
    }
    return { ...q, options, correct_answer: target };
  });
}

export interface Graded {
  score: number;
  total: number;
  percent: number;
  passed: boolean;
}

/** One point per correct answer; a pass is 50% or more. */
export function grade(questions: readonly Pick<StoredQuestion, "correct_answer">[], answers: readonly (OptionKey | null)[]): Graded {
  const total = questions.length;
  const score = questions.reduce((sum, q, i) => sum + (answers[i] === q.correct_answer ? 1 : 0), 0);
  const percent = total === 0 ? 0 : Math.round((score / total) * 100);
  return { score, total, percent, passed: total > 0 && (score / total) * 100 >= PASS_PERCENT };
}
