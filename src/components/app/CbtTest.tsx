import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { aiFailureMessage, api, OPTION_KEYS, TEST_MINUTES, type OptionKey, type ReviewItem, type TestPaper, type TestResult } from "@/lib/web-api";

import { AiWaiting, Bubble, type BubbleState } from "./parts";

type Stage = "idle" | "making" | "taking" | "marking" | "result";

function Option({ letter, text, state, onClick }: { letter: OptionKey; text: string; state: BubbleState; onClick?: () => void }) {
  const className = cn(
    "flex min-h-[60px] w-full items-center gap-3 rounded-2xl px-3 py-2 text-left transition-colors",
    state === "idle" ? "bg-card" : state === "wrong" ? "bg-destructive/10" : "bg-primary/15",
    onClick && "hover:bg-secondary cursor-pointer",
  );
  const body = (
    <>
      <Bubble letter={letter} state={state} />
      <span className="text-foreground flex-1 text-[17px] leading-6">{text}</span>
    </>
  );
  return onClick ? (
    <button type="button" aria-pressed={state === "chosen"} aria-label={`${letter}. ${text}`} onClick={onClick} className={className}>
      {body}
    </button>
  ) : (
    <div className={className}>{body}</div>
  );
}

function Review({ item, index }: { item: ReviewItem; index: number }) {
  const right = item.chosen === item.correctAnswer;
  return (
    <div className="space-y-2">
      <p className="text-foreground text-[17px] leading-6 font-semibold">
        {index + 1}. {item.question}
      </p>
      {OPTION_KEYS.map((k) => (
        <Option key={k} letter={k} text={item.options[k]} state={k === item.correctAnswer ? "right" : k === item.chosen ? "wrong" : "idle"} />
      ))}
      <p className={cn("text-[15px] font-semibold", right ? "text-primary-deep" : "text-destructive")}>
        {item.chosen === null
          ? `Not answered. Correct answer: ${item.correctAnswer}`
          : right
            ? `Correct: ${item.correctAnswer}`
            : `You chose ${item.chosen}. Correct answer: ${item.correctAnswer}`}
      </p>
      <p className="text-muted-foreground text-[15px] leading-[22px]">{item.explanation}</p>
    </div>
  );
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export function CbtTest({ materialId }: { materialId: string }) {
  const queryClient = useQueryClient();
  const [stage, setStage] = useState<Stage>("idle");
  const [paper, setPaper] = useState<TestPaper | null>(null);
  const [answers, setAnswers] = useState<(OptionKey | null)[]>([]);
  const [at, setAt] = useState(0);
  const [endsAt, setEndsAt] = useState(0);
  const [left, setLeft] = useState(TEST_MINUTES * 60);
  const [result, setResult] = useState<TestResult | null>(null);
  const [failed, setFailed] = useState<{ at: "make" | "mark"; message: string } | null>(null);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  const start = () => {
    setStage("making");
    setFailed(null);
    api.startTest(materialId).then(
      (p) => {
        setPaper(p);
        setAnswers(p.questions.map(() => null));
        setAt(0);
        setEndsAt(Date.now() + TEST_MINUTES * 60_000);
        setLeft(TEST_MINUTES * 60);
        setResult(null);
        setStage("taking");
      },
      (error: unknown) => {
        setFailed({ at: "make", message: aiFailureMessage(error, "We could not make a test from this PDF just now. Please try again.") });
        setStage("idle");
      },
    );
  };

  const submit = () => {
    if (!paper) return;
    setStage("marking");
    setFailed(null);
    api.submitTest(paper.testId, answersRef.current).then(
      (r) => {
        setResult(r);
        setStage("result");
        // The score changes the leaderboard, the profile and this note's test count.
        for (const key of ["home", "profile", "me", "courses", "course"]) void queryClient.invalidateQueries({ queryKey: [key] });
      },
      (error: unknown) => {
        setFailed({ at: "mark", message: aiFailureMessage(error, "We could not submit your test. Your answers are kept, please try again.") });
        setStage("taking");
      },
    );
  };
  const submitRef = useRef(submit);
  submitRef.current = submit;

  // The clock follows the real time, so a sleeping tab cannot stretch the 20 minutes.
  useEffect(() => {
    if (stage !== "taking") return;
    const timer = window.setInterval(() => {
      const seconds = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
      setLeft(seconds);
      if (seconds === 0) {
        window.clearInterval(timer);
        submitRef.current();
      }
    }, 500);
    return () => window.clearInterval(timer);
  }, [stage, endsAt]);

  // Questions the student missed come first, so the review starts where it helps most.
  const review = useMemo(() => {
    if (!result) return [];
    const indexed = result.review.map((item, index) => ({ item, index }));
    return [...indexed.filter((r) => r.item.chosen !== r.item.correctAnswer), ...indexed.filter((r) => r.item.chosen === r.item.correctAnswer)];
  }, [result]);

  if (stage === "making") return <AiWaiting />;
  if (stage === "marking") return <AiWaiting label="Marking your test..." />;

  if (stage === "idle" || !paper) {
    return (
      <div className="space-y-4 py-4">
        <p className="text-muted-foreground text-[17px] leading-6">
          Exam-style questions made only from this PDF: 20 for a full note. You have {TEST_MINUTES} minutes and you pass with 50%.
        </p>
        {failed?.at === "make" ? <p className="text-destructive text-[17px] leading-6">{failed.message}</p> : null}
        <Button size="big" className="w-full sm:w-auto" onClick={start}>
          {failed ? "Try again" : "Generate CBT Test From This PDF"}
        </Button>
      </div>
    );
  }

  if (stage === "result" && result) {
    return (
      <div className="py-4">
        <div
          className={cn(
            "flex flex-col items-center gap-2 rounded-[28px] p-8 text-center",
            result.passed ? "bg-primary text-primary-foreground" : "bg-destructive text-destructive-foreground",
          )}
        >
          <p className="text-[17px] font-bold">{result.passed ? "PASS" : "FAIL"}</p>
          <p className="font-display leading-none font-extrabold tabular-nums">
            <span className="text-[72px]">{result.score}</span>
            <span className="text-[28px]">/{result.total}</span>
          </p>
          <p className="text-[22px] font-bold">{result.percent}%</p>
          <p className="text-[15px] font-semibold">
            {result.score} {result.score === 1 ? "point" : "points"} added to your leaderboard score
          </p>
        </div>
        <Button size="big" className="mt-5 w-full sm:w-auto" onClick={start}>
          Retake Test
        </Button>
        <h2 className="font-display text-foreground pt-8 pb-3 text-[22px] leading-7 font-bold">Review</h2>
        <div className="space-y-8">
          {review.map(({ item, index }) => (
            <Review key={index} item={item} index={index} />
          ))}
        </div>
      </div>
    );
  }

  const total = paper.questions.length;
  const q = paper.questions[at];
  const answered = answers.filter((a) => a !== null).length;
  if (!q) return null;

  return (
    <div className="space-y-5 py-4">
      {paper.warning ? <p className="bg-badge text-badge-foreground rounded-2xl p-3 text-[15px] font-semibold">{paper.warning}</p> : null}
      <div className="flex items-center">
        <p className="text-foreground flex-1 text-[17px] font-bold">
          Question {at + 1} of {total}
        </p>
        <p
          role="timer"
          aria-label={`Time left ${clock(left)}`}
          className={cn("text-[17px] font-bold tabular-nums", left <= 60 ? "text-destructive" : "text-primary-deep")}
        >
          {clock(left)}
        </p>
      </div>
      <div
        role="progressbar"
        aria-label="Questions answered"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={answered}
        className="bg-muted h-2 overflow-hidden rounded-full"
      >
        <div className="bg-primary h-2 rounded-full transition-[width]" style={{ width: `${(answered / total) * 100}%` }} />
      </div>
      <p className="font-display text-foreground text-[22px] leading-[30px] font-bold">{q.question}</p>
      <div className="space-y-2">
        {OPTION_KEYS.map((k) => (
          <Option
            key={k}
            letter={k}
            text={q.options[k]}
            state={answers[at] === k ? "chosen" : "idle"}
            onClick={() => setAnswers((prev) => prev.map((a, i) => (i === at ? k : a)))}
          />
        ))}
      </div>
      {failed?.at === "mark" ? <p className="text-destructive text-[17px] leading-6">{failed.message}</p> : null}
      <div className="grid grid-cols-2 gap-3">
        <Button variant="quiet" size="big" disabled={at === 0} onClick={() => setAt((i) => Math.max(0, i - 1))}>
          Previous
        </Button>
        {at === total - 1 ? (
          <Button size="big" onClick={submit}>
            Submit
          </Button>
        ) : (
          <Button size="big" onClick={() => setAt((i) => Math.min(total - 1, i + 1))}>
            Next
          </Button>
        )}
      </div>
      {at !== total - 1 ? (
        <button type="button" onClick={submit} className="text-primary-deep mx-auto block min-h-11 cursor-pointer text-[15px] font-semibold hover:underline">
          Submit now ({answered} of {total} answered)
        </button>
      ) : null}
    </div>
  );
}
