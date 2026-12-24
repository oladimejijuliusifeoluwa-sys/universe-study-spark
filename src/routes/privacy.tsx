import { createFileRoute, Link } from "@tanstack/react-router";

import { quietLink, Wordmark } from "@/components/app/parts";
import { PrivacyContent } from "@/components/app/Privacy";
import { pageHead } from "@/lib/format";

export const Route = createFileRoute("/privacy")({
  head: () => pageHead("Privacy policy", "What UniVerse keeps about you, what other students see, how AI is used and how to delete your data.", { index: true }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-10">
      <Link to="/" aria-label="UniVerse home">
        <Wordmark />
      </Link>
      <h1 className="font-display text-foreground pt-8 pb-6 text-[34px] leading-[1.15] font-extrabold">Privacy policy</h1>
      <PrivacyContent />
      <Link to="/" className={`${quietLink} mt-8 inline-block text-[17px]`}>
        Back to UniVerse
      </Link>
    </main>
  );
}
