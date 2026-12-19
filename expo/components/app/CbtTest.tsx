import { useMemo, useRef, useState } from "react";
import { Pressable, View } from "react-native";

import { Countdown } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { impact, success, tick } from "@/lib/haptics";
import { aiFailureMessage, store } from "@/lib/store";
import { useThemeColors } from "@/lib/theme";
import { OPTION_KEYS, type OptionKey, type ReviewItem, TEST_MINUTES, type TestPaper, type TestResult } from "@/lib/types";
import { cn } from "@/lib/utils";

import { AiWaiting } from "./ExplainTab";
import { BigButton, Bubble } from "./parts";

type Stage = "idle" | "making" | "taking" | "marking" | "result";

function Option({
  letter,
  text,
  state,
  onPress,
}: {
  letter: OptionKey;
  text: string;
  state: "idle" | "chosen" | "right" | "wrong";
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected: state === "chosen" }}
      accessibilityLabel={`${letter}. ${text}`}
      disabled={!onPress}
      onPress={onPress}
      className={cn(
        "min-h-[60px] flex-row items-center gap-item rounded-control px-item py-stack",
        state === "idle" ? "bg-card" : state === "wrong" ? "bg-destructive/10" : "bg-primary/15",
        onPress && "active:bg-secondary",
      )}
    >
      <Bubble letter={letter} state={state} />
      <Text className="flex-1 text-[17px] leading-[24px] text-foreground">{text}</Text>
    </Pressable>
  );
}

function Review({ item, index }: { item: ReviewItem; index: number }) {
  const right = item.chosen === item.correct_answer;
  return (
    <View className="gap-stack">
      <Text className="text-[17px] font-semibold leading-[24px] text-foreground">
        {index + 1}. {item.question}
      </Text>
      {OPTION_KEYS.map((k) => (
        <Option
          key={k}
          letter={k}
          text={item.options[k]}
          state={k === item.correct_answer ? "right" : k === item.chosen ? "wrong" : "idle"}
        />
      ))}
      <Text className={cn("text-[15px] font-semibold", right ? "text-primary-deep" : "text-destructive")}>
        {item.chosen === null
          ? `Not answered. Correct answer: ${item.correct_answer}`
          : right
            ? `Correct: ${item.correct_answer}`
            : `You chose ${item.chosen}. Correct answer: ${item.correct_answer}`}
      </Text>
      <Text className="text-[15px] leading-[22px] text-muted-foreground">{item.explanation}</Text>
    </View>
  );
}

export function CbtTest({ materialId, onFinished }: { materialId: string; onFinished?: () => void }) {
  const c = useThemeColors();
  const [stage, setStage] = useState<Stage>("idle");
  const [paper, setPaper] = useState<TestPaper | null>(null);
  const [answers, setAnswers] = useState<(OptionKey | null)[]>([]);
  const [at, setAt] = useState(0);
  const [endsAt, setEndsAt] = useState<Date>(() => new Date());
  const [result, setResult] = useState<TestResult | null>(null);
  const [failed, setFailed] = useState<{ at: "make" | "mark"; message: string } | null>(null);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  const start = () => {
    setStage("making");
    setFailed(null);
    store.startTest(materialId).then(
      (p) => {
        setPaper(p);
        setAnswers(p.questions.map(() => null));
        setAt(0);
        setEndsAt(new Date(Date.now() + TEST_MINUTES * 60_000));
        setResult(null);
        setStage("taking");
      },
      (error) => {
        setFailed({ at: "make", message: aiFailureMessage(error, "We could not make a test from this PDF just now. Please try again.") });
        setStage("idle");
      },
    );
  };

  const submit = () => {
    if (!paper) return;
    setStage("marking");
    setFailed(null);
    store.submitTest(paper.test_id, answersRef.current).then(
      (r) => {
        if (r.passed) success();
        else impact();
        setResult(r);
        setStage("result");
        onFinished?.();
      },
      (error) => {
        setFailed({ at: "mark", message: aiFailureMessage(error, "We could not submit your test. Your answers are kept, please try again.") });
        setStage("taking");
      },
    );
  };

  // Questions the student missed come first, so the review starts where it helps most.
  const review = useMemo(() => {
    if (!result) return [];
    const indexed = result.review.map((item, index) => ({ item, index }));
    return [...indexed.filter((r) => r.item.chosen !== r.item.correct_answer), ...indexed.filter((r) => r.item.chosen === r.item.correct_answer)];
  }, [result]);

  if (stage === "making") return <AiWaiting />;
  if (stage === "marking") return <AiWaiting label="Marking your test..." />;

  if (stage === "idle" || !paper) {
    return (
      <View className="gap-item py-inset">
        <Text className="text-[17px] leading-[24px] text-muted-foreground">
          Exam-style questions made only from this PDF: 20 for a full note. You have {TEST_MINUTES} minutes and you pass with 50%.
        </Text>
        {failed?.at === "make" ? <Text className="text-[17px] leading-[24px] text-destructive">{failed.message}</Text> : null}
        <BigButton label={failed ? "Try again" : "Generate CBT Test From This PDF"} onPress={start} />
      </View>
    );
  }

  if (stage === "result" && result) {
    return (
      <View className="pb-inset pt-inset">
        <View className={cn("items-center gap-stack rounded-hero p-group", result.passed ? "bg-primary" : "bg-destructive")}>
          <Text className="text-[17px] font-bold text-primary-foreground">{result.passed ? "PASS" : "FAIL"}</Text>
          <View className="flex-row items-baseline">
            <Text className="font-display text-[72px] leading-[84px] text-primary-foreground" style={{ fontVariant: ["tabular-nums"] }}>
              {result.score}
            </Text>
            <Text className="font-heading text-[28px] leading-[34px] text-primary-foreground">/{result.total}</Text>
          </View>
          <Text className="text-[22px] font-bold text-primary-foreground">{result.percent}%</Text>
          <Text className="text-center text-[15px] font-semibold text-primary-foreground">
            {result.score} {result.score === 1 ? "point" : "points"} added to your leaderboard score
          </Text>
        </View>
        <View className="pt-inset">
          <BigButton label="Retake Test" onPress={start} />
        </View>
        <Text accessibilityRole="header" className="pb-item pt-group font-heading text-[22px] leading-[28px] text-foreground">
          Review
        </Text>
        <View className="gap-group">
          {review.map(({ item, index }) => (
            <Review key={index} item={item} index={index} />
          ))}
        </View>
      </View>
    );
  }

  const total = paper.questions.length;
  const q = paper.questions[at];
  const answered = answers.filter((a) => a !== null).length;
  if (!q) return null;

  return (
    <View className="gap-inset pb-inset pt-inset">
      {paper.warning ? (
        <View className="rounded-control bg-accent p-item">
          <Text className="text-[15px] font-semibold text-accent-foreground">{paper.warning}</Text>
        </View>
      ) : null}
      <View className="flex-row items-center">
        <Text className="flex-1 text-[17px] font-bold text-foreground">
          Question {at + 1} of {total}
        </Text>
        <Countdown to={endsAt} onEnd={submit} size={17} weight="bold" color={c.primaryDeep} />
      </View>
      <View
        className="h-[8px] overflow-hidden rounded-full bg-muted"
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: total, now: answered }}
      >
        <View className="h-[8px] rounded-full bg-primary" style={{ width: `${(answered / total) * 100}%` }} />
      </View>

      <Text className="font-heading text-[22px] leading-[30px] text-foreground">{q.question}</Text>
      <View className="gap-stack" accessibilityRole="radiogroup">
        {OPTION_KEYS.map((k) => (
          <Option
            key={k}
            letter={k}
            text={q.options[k]}
            state={answers[at] === k ? "chosen" : "idle"}
            onPress={() => {
              tick();
              setAnswers((prev) => prev.map((a, i) => (i === at ? k : a)));
            }}
          />
        ))}
      </View>

      {failed?.at === "mark" ? <Text className="text-[17px] leading-[24px] text-destructive">{failed.message}</Text> : null}

      <View className="flex-row gap-item pt-stack">
        <View className="flex-1">
          <BigButton label="Previous" variant="quiet" disabled={at === 0} onPress={() => setAt((i) => Math.max(0, i - 1))} />
        </View>
        <View className="flex-1">
          {at === total - 1 ? (
            <BigButton label="Submit" onPress={submit} />
          ) : (
            <BigButton label="Next" onPress={() => setAt((i) => Math.min(total - 1, i + 1))} />
          )}
        </View>
      </View>
      {at !== total - 1 ? (
        <Pressable accessibilityRole="button" onPress={submit} className="min-h-[44px] items-center justify-center active:opacity-60">
          <Text className="text-[15px] font-semibold text-primary-deep">
            Submit now ({answered} of {total} answered)
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}
