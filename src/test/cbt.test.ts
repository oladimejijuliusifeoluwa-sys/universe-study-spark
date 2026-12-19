import { describe, expect, it } from "vitest";

import { balanceAnswers, difficultyMix, grade, questionCountFor, type StoredQuestion } from "@/lib/cbt";

const question = (i: number): StoredQuestion => ({
  question: `Q${i}`,
  options: { A: `right${i}`, B: `w1-${i}`, C: `w2-${i}`, D: `w3-${i}` },
  correct_answer: "A",
  explanation: "",
  difficulty: "easy",
});

describe("CBT rules", () => {
  it("makes 20 questions, or 10 when the PDF has under 300 words", () => {
    expect(questionCountFor(300)).toBe(20);
    expect(questionCountFor(5000)).toBe(20);
    expect(questionCountFor(299)).toBe(10);
  });

  it("uses 10 easy, 7 medium and 3 hard questions in a full test", () => {
    expect(difficultyMix(20)).toEqual({ easy: 10, medium: 7, hard: 3 });
  });

  it("spreads correct answers evenly across A-D and keeps the right option text", () => {
    const balanced = balanceAnswers(Array.from({ length: 20 }, (_, i) => question(i)));
    const counts = { A: 0, B: 0, C: 0, D: 0 };
    balanced.forEach((q, i) => {
      counts[q.correct_answer] += 1;
      expect(q.options[q.correct_answer]).toBe(`right${i}`);
      expect(Object.values(q.options).sort()).toEqual([`right${i}`, `w1-${i}`, `w2-${i}`, `w3-${i}`].sort());
    });
    expect(counts).toEqual({ A: 5, B: 5, C: 5, D: 5 });
  });

  it("passes at 50% and fails below it", () => {
    const qs = Array.from({ length: 20 }, () => ({ correct_answer: "B" as const }));
    const answers = (right: number) => qs.map((_, i) => (i < right ? ("B" as const) : null));
    expect(grade(qs, answers(10))).toEqual({ score: 10, total: 20, percent: 50, passed: true });
    expect(grade(qs, answers(9)).passed).toBe(false);
    expect(grade(qs, answers(20)).percent).toBe(100);
  });
});
