import { useMutation, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { aiFailureMessage, api, type Explanation, type MaterialDetail } from "@/lib/web-api";
import { materialQuery } from "@/lib/web-queries";

import { AiWaiting, Bubble } from "./parts";

function Heading({ children }: { children: string }) {
  return <h2 className="font-display text-foreground pt-8 pb-3 text-[22px] leading-7 font-bold">{children}</h2>;
}

export function ExplainTab({ materialId, explanation }: { materialId: string; explanation: Explanation | null }) {
  const queryClient = useQueryClient();
  const explain = useMutation({
    mutationFn: () => api.explain(materialId),
    onSuccess: (result) => {
      queryClient.setQueryData<MaterialDetail>(materialQuery(materialId).queryKey, (old) => (old ? { ...old, explanation: result } : old));
    },
  });

  if (explain.isPending) return <AiWaiting />;
  if (!explanation) {
    return (
      <div className="space-y-4 py-4">
        <p className="text-muted-foreground text-[17px] leading-6">
          Get a simple summary, 5 key points for your exam, the hard words explained, and a Pidgin version. It only uses what is in this
          PDF.
        </p>
        {explain.isError ? (
          <p className="text-destructive text-[17px] leading-6">
            {aiFailureMessage(explain.error, "We could not explain this PDF just now. Please try again.")}
          </p>
        ) : null}
        <Button size="big" className="w-full sm:w-auto" onClick={() => explain.mutate()}>
          {explain.isError ? "Try again" : "Explain This PDF"}
        </Button>
      </div>
    );
  }
  return (
    <div className="pb-4">
      <Heading>Simple Summary</Heading>
      <p className="text-foreground text-[17px] leading-[26px]">{explanation.summary}</p>
      <Heading>5 Key Points for Exam</Heading>
      <ol className="space-y-3">
        {explanation.keyPoints.map((point, i) => (
          <li key={i} className="flex gap-3">
            <Bubble letter={String(i + 1)} size={28} state="chosen" />
            <span className="text-foreground flex-1 text-[17px] leading-6">{point}</span>
          </li>
        ))}
      </ol>
      <Heading>Difficult Terms Explained</Heading>
      <dl className="grid gap-5 sm:grid-cols-2">
        {explanation.terms.map((t, i) => (
          <div key={i} className="space-y-1">
            <dt className="text-primary-deep text-[17px] font-bold">{t.term}</dt>
            <dd className="text-foreground text-[17px] leading-6">{t.meaning}</dd>
            <dd className="text-muted-foreground text-[15px] leading-[22px]">Example: {t.example}</dd>
          </div>
        ))}
      </dl>
      <Heading>Pidgin Version</Heading>
      <div className="bg-badge text-badge-foreground space-y-2 rounded-3xl p-5">
        {explanation.pidgin.map((line, i) => (
          <p key={i} className="text-[17px] leading-6 font-semibold">
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}
