import { createFileRoute, Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/confirmed")({
  head: () => ({
    meta: [
      { title: "Email confirmed | UniVerse" },
      { name: "description", content: "Your UniVerse email is confirmed. Open the app and log in." },
      { property: "og:title", content: "Email confirmed | UniVerse" },
      { property: "og:description", content: "Your UniVerse email is confirmed. Open the app and log in." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Confirmed,
});

function Confirmed() {
  return (
    <main className="bg-background flex min-h-screen items-center justify-center px-6">
      <div className="max-w-md text-center">
        <h1 className="text-foreground text-3xl font-bold">Your email is confirmed</h1>
        <p className="text-muted-foreground mt-3 text-lg">Log in here, or open the UniVerse app on your phone and log in.</p>
        <Button asChild size="big" className="mt-6">
          <Link to="/auth" search={{ mode: "login" }}>
            Log in
          </Link>
        </Button>
      </div>
    </main>
  );
}
