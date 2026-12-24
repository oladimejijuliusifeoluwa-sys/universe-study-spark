import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { Bubble, Wordmark } from "@/components/app/parts";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const title = "UniVerse | Study your notes with AI and CBT practice";
const description =
  "For 100 and 200 level Nigerian university students: upload your PDF notes, get a simple AI explanation with a Pidgin version, and take a 20-question CBT test before the exam.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const steps = [
  { letter: "A", title: "Upload your note", body: "Add the PDF your lecturer shared, under the right course. Students in your school can study it too." },
  { letter: "B", title: "Let AI explain it", body: "A simple summary, 5 key points for your exam, the hard words explained, and a Pidgin version." },
  { letter: "C", title: "Take a CBT test", body: "20 exam-style questions made only from that PDF, 20 minutes on the clock, pass at 50%." },
  { letter: "D", title: "Climb the leaderboard", body: "Every correct answer adds to your score. See how you rank in your school." },
];

const sample = [
  { letter: "A", text: "It stores genetic material" },
  { letter: "B", text: "It controls what enters and leaves the cell" },
  { letter: "C", text: "It makes proteins" },
  { letter: "D", text: "It produces energy" },
];

function Landing() {
  // Server-rendered for everyone; the buttons switch once the browser knows a student is logged in.
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
  }, []);

  return (
    <div className="bg-background min-h-screen">
      <header className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-5">
        <Wordmark />
        {signedIn ? (
          <Button asChild variant="quiet" className="h-11 rounded-full px-5 text-[15px] font-bold">
            <Link to="/home">Open UniVerse</Link>
          </Button>
        ) : (
          <Button asChild variant="quiet" className="h-11 rounded-full px-5 text-[15px] font-bold">
            <Link to="/auth" search={{ mode: "login" }}>
              Log in
            </Link>
          </Button>
        )}
      </header>

      <main>
        <section className="mx-auto grid w-full max-w-5xl items-center gap-10 px-5 pt-10 pb-16 md:grid-cols-2 md:pt-20">
          <div>
            <p className="bg-badge text-badge-foreground inline-block rounded-full px-3 py-1 text-[13px] font-semibold">
              For 100L and 200L students
            </p>
            <h1 className="font-display text-foreground pt-4 text-[44px] leading-[1.05] font-extrabold md:text-[64px]">
              Read am. Understand am. <span className="text-primary-deep">Pass am.</span>
            </h1>
            <p className="text-muted-foreground max-w-md pt-5 text-[19px] leading-7">
              Upload your notes. Let AI explain them. Test yourself before the exam.
            </p>
            <div className="flex flex-wrap gap-3 pt-8">
              {signedIn ? (
                <Button asChild size="big">
                  <Link to="/home">Open UniVerse</Link>
                </Button>
              ) : (
                <>
                  <Button asChild size="big">
                    <Link to="/auth">Create your account</Link>
                  </Button>
                  <Button asChild size="big" variant="quiet">
                    <Link to="/auth" search={{ mode: "login" }}>
                      Log in
                    </Link>
                  </Button>
                </>
              )}
            </div>
            <p className="text-muted-foreground pt-4 text-[15px]">FUTA, OAU, UNILORIN, UNILAG, UI and more.</p>
          </div>

          <div aria-hidden className="bg-card rounded-[28px] p-5 md:p-7">
            <div className="flex items-center">
              <p className="text-foreground flex-1 text-[15px] font-bold">Question 7 of 20</p>
              <p className="text-primary-deep text-[15px] font-bold tabular-nums">12:48</p>
            </div>
            <div className="bg-muted mt-3 h-2 rounded-full">
              <div className="bg-primary h-2 w-1/3 rounded-full" />
            </div>
            <p className="font-display text-foreground pt-5 pb-4 text-[22px] leading-[30px] font-bold">
              What is the main function of the cell membrane?
            </p>
            <div className="space-y-2">
              {sample.map((o) => (
                <div
                  key={o.letter}
                  className={`flex min-h-14 items-center gap-3 rounded-2xl px-3 py-2 ${o.letter === "B" ? "bg-primary/15" : "bg-background"}`}
                >
                  <Bubble letter={o.letter} state={o.letter === "B" ? "chosen" : "idle"} />
                  <span className="text-foreground text-[16px] leading-6">{o.text}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-card">
          <div className="mx-auto w-full max-w-5xl px-5 py-16">
            <h2 className="font-display text-foreground text-[34px] leading-[1.15] font-extrabold">How it works</h2>
            <ol className="grid gap-8 pt-8 sm:grid-cols-2">
              {steps.map((step) => (
                <li key={step.letter} className="flex gap-4">
                  <Bubble letter={step.letter} size={44} state="chosen" />
                  <div>
                    <h3 className="font-display text-foreground text-[22px] leading-7 font-bold">{step.title}</h3>
                    <p className="text-muted-foreground pt-1 text-[17px] leading-6">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto w-full max-w-5xl px-5 py-16 text-center">
          <h2 className="font-display text-foreground text-[34px] leading-[1.15] font-extrabold">Your next test is 20 questions away</h2>
          <p className="text-muted-foreground mx-auto max-w-md pt-3 text-[17px] leading-6">
            The same account works here and in the UniVerse phone app.
          </p>
          <Button asChild size="big" className="mt-6">
            {signedIn ? <Link to="/home">Open UniVerse</Link> : <Link to="/auth">Create your account</Link>}
          </Button>
        </section>
      </main>

      <footer className="border-border border-t">
        <div className="text-muted-foreground mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-6 text-[15px]">
          <span>UniVerse</span>
          <Link to="/privacy" className="hover:underline">
            Privacy policy
          </Link>
        </div>
      </footer>
    </div>
  );
}
